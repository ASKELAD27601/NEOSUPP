import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CartItem, Product } from '../types';

// Blueprint-synced constraints (mirrors firebase-blueprint.json)
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]*$/;
const HTTPS_REGEX = /^(https:\/\/.*|)$/;
const ORDER_NUMBER_REGEX = /^NEO-ORD-[0-9]{6}$/;

const clampStr = (val: string | null | undefined, max: number): string =>
  (val ?? '').trim().slice(0, max);

const clampInt = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(Number.isFinite(val) ? val : min)));

const clampNum = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(val) ? Number(val.toFixed(2)) : min));

const normalizeCurrency = (currency: string): 'Bs.' | '$' | 'USD' => {
  if (currency === '$' || currency === 'USD') return currency;
  return 'Bs.';
};

export function sanitizeId(raw: string, maxLen = 80): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen);
  return cleaned && ID_REGEX.test(cleaned) ? cleaned : 'item';
}

export function getCartItemDocId(productId: string, flavor: string, size: string): string {
  const raw = `${sanitizeId(productId, 48)}__${sanitizeId(flavor, 32)}__${sanitizeId(size, 32)}`;
  return sanitizeId(raw, 128);
}

export interface UserPrivateInfo {
  email: string;
  phone: string;
  address: string;
  city: string;
  mapsLink: string;
}

export interface StoredOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  deliveryMethod: 'sucre' | 'nacional';
  deliveryCity: string;
  paymentMethod: 'qr' | 'pago_destino';
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  currency: 'Bs.' | '$' | 'USD';
  promoCode: string;
  itemCount: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAtMs: number;
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeName = clampStr(user.displayName || user.email?.split('@')[0] || 'Cliente NEOSUPP', 80) || 'Cliente NEOSUPP';
  const rawPhoto = clampStr(user.photoURL, 500);
  const safePhoto = HTTPS_REGEX.test(rawPhoto) ? rawPhoto : '';

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: user.uid,
        displayName: safeName,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const data = snap.data();
    const needsUpdate =
      data.displayName !== safeName || (safePhoto && data.photoURL !== safePhoto);
    if (needsUpdate) {
      await updateDoc(ref, {
        displayName: safeName,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserPrivateInfo(uid: string): Promise<UserPrivateInfo | null> {
  const path = `users/${uid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      email: typeof data.email === 'string' ? data.email : '',
      phone: typeof data.phone === 'string' ? data.phone : '',
      address: typeof data.address === 'string' ? data.address : '',
      city: typeof data.city === 'string' ? data.city : '',
      mapsLink: typeof data.mapsLink === 'string' ? data.mapsLink : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserPrivateInfo(
  uid: string,
  info: UserPrivateInfo
): Promise<UserPrivateInfo> {
  const rawEmail = clampStr(info.email, 120);
  const rawPhone = clampStr(info.phone, 30).replace(/[^0-9+\-\s()]/g, '');
  const rawMaps = clampStr(info.mapsLink, 400);

  const sanitized: UserPrivateInfo = {
    email: EMAIL_REGEX.test(rawEmail) ? rawEmail : '',
    phone: PHONE_REGEX.test(rawPhone) ? rawPhone : '',
    address: clampStr(info.address, 200),
    city: clampStr(info.city, 80),
    mapsLink: HTTPS_REGEX.test(rawMaps) ? rawMaps : '',
  };

  const path = `users/${uid}/private/info`;
  const ref = doc(db, 'users', uid, 'private', 'info');

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: uid,
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      const unchanged =
        existing.email === sanitized.email &&
        existing.phone === sanitized.phone &&
        existing.address === sanitized.address &&
        existing.city === sanitized.city &&
        existing.mapsLink === sanitized.mapsLink;
      if (!unchanged) {
        await updateDoc(ref, {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
      }
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserCart(
  uid: string,
  allProducts: Product[]
): Promise<CartItem[]> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(
      collection(db, 'users', uid, 'cart'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const productMap = new Map(allProducts.map((p) => [p.id, p]));
    const loaded: CartItem[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const productId = typeof data.productId === 'string' ? data.productId : '';
      const matched = productMap.get(productId);
      const quantity = clampInt(Number(data.quantity) || 1, 1, 99);
      const unitPrice = clampNum(Number(data.unitPrice) || 0, 0, 100000);
      const currency = normalizeCurrency(typeof data.currency === 'string' ? data.currency : 'Bs.');
      const flavor = clampStr(data.flavor, 80) || 'DEFAULT';
      const size = clampStr(data.size, 60) || 'STANDARD';

      if (matched) {
        loaded.push({
          product: matched,
          flavor,
          size,
          quantity,
          price: unitPrice,
        });
      } else if (productId) {
        // Reconstruct lightweight ticket/legacy item if removed from catalog
        loaded.push({
          product: {
            id: productId,
            slug: productId,
            name: clampStr(data.productName, 120) || 'NEOSUPP Item',
            subtitle: '',
            series: 'NEOSUPP',
            category: 'creatine',
            price: unitPrice,
            currency,
            rating: 5,
            reviewsCount: 0,
            description: '',
            image: '/icon-light-192.png',
            specs: [],
            benefits: [],
            usage: { description: '', liquid: '', timing: '' },
          },
          flavor,
          size,
          quantity,
          price: unitPrice,
        });
      }
    });

    return loaded;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCartItem(uid: string, item: CartItem): Promise<void> {
  const docId = getCartItemDocId(item.product.id, item.flavor, item.size);
  const path = `users/${uid}/cart/${docId}`;
  const ref = doc(db, 'users', uid, 'cart', docId);
  const productId = sanitizeId(item.product.id, 80);
  const productName = clampStr(item.product.name, 120) || 'Producto';
  const flavor = clampStr(item.flavor, 80) || 'DEFAULT';
  const size = clampStr(item.size, 60) || 'STANDARD';
  const quantity = clampInt(item.quantity, 1, 99);
  const unitPrice = clampNum(item.price, 0, 100000);
  const currency = normalizeCurrency(item.product.currency);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: uid,
        productId,
        productName,
        flavor,
        size,
        quantity,
        unitPrice,
        currency,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        quantity,
        unitPrice,
        productName,
        currency,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCartItem(
  uid: string,
  productId: string,
  flavor: string,
  size: string
): Promise<void> {
  const docId = getCartItemDocId(productId, flavor, size);
  const path = `users/${uid}/cart/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserCart(uid: string): Promise<void> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(
      collection(db, 'users', uid, 'cart'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateOrderInput {
  orderNumber: string;
  customerName: string;
  deliveryMethod: 'sucre' | 'nacional';
  deliveryCity: string;
  paymentMethod: 'qr' | 'pago_destino';
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  currency: string;
  promoCode: string;
  items: CartItem[];
}

export async function createOrderRecord(
  uid: string,
  input: CreateOrderInput
): Promise<string> {
  const safeOrderNumber = ORDER_NUMBER_REGEX.test(input.orderNumber)
    ? input.orderNumber
    : `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
  const orderId = sanitizeId(`${safeOrderNumber}-${Date.now()}`, 128);
  const orderPath = `orders/${orderId}`;
  const orderRef = doc(db, 'orders', orderId);

  const boundedItems = input.items.slice(0, 100);
  if (boundedItems.length === 0) {
    throw new Error('Cannot create order with zero items.');
  }

  try {
    const batch = writeBatch(db);
    batch.set(orderRef, {
      orderNumber: safeOrderNumber,
      userId: uid,
      customerName: clampStr(input.customerName, 100) || 'Cliente NEOSUPP',
      deliveryMethod: input.deliveryMethod === 'nacional' ? 'nacional' : 'sucre',
      deliveryCity: clampStr(
        input.deliveryMethod === 'sucre' ? 'Sucre' : input.deliveryCity,
        80
      ),
      paymentMethod: input.paymentMethod === 'pago_destino' ? 'pago_destino' : 'qr',
      subtotal: clampNum(input.subtotal, 0, 1000000),
      discountAmount: clampNum(input.discountAmount, 0, 1000000),
      shippingCost: clampNum(input.shippingCost, 0, 10000),
      total: clampNum(input.total, 0, 1000000),
      currency: normalizeCurrency(input.currency),
      promoCode: clampStr(input.promoCode, 40).toUpperCase(),
      itemCount: clampInt(boundedItems.length, 1, 100),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    boundedItems.forEach((item, index) => {
      const itemId = sanitizeId(`item_${index}_${item.product.id}`, 128);
      const itemRef = doc(db, 'orders', orderId, 'items', itemId);
      const quantity = clampInt(item.quantity, 1, 99);
      const unitPrice = clampNum(item.price, 0, 100000);
      batch.set(itemRef, {
        orderId,
        userId: uid,
        productId: sanitizeId(item.product.id, 80),
        productName: clampStr(item.product.name, 120) || 'Producto',
        flavor: clampStr(item.flavor, 80) || 'DEFAULT',
        size: clampStr(item.size, 60) || 'STANDARD',
        quantity,
        unitPrice,
        lineTotal: clampNum(unitPrice * quantity, 0, 10000000),
        currency: normalizeCurrency(item.product.currency),
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, orderPath);
  }
}

export async function loadUserOrders(uid: string): Promise<StoredOrder[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    const orders: StoredOrder[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const createdAt = data.createdAt;
      const createdAtMs =
        createdAt && typeof createdAt.toMillis === 'function' ? createdAt.toMillis() : 0;

      orders.push({
        id: docSnap.id,
        orderNumber: typeof data.orderNumber === 'string' ? data.orderNumber : docSnap.id,
        userId: typeof data.userId === 'string' ? data.userId : uid,
        customerName: typeof data.customerName === 'string' ? data.customerName : '',
        deliveryMethod: data.deliveryMethod === 'nacional' ? 'nacional' : 'sucre',
        deliveryCity: typeof data.deliveryCity === 'string' ? data.deliveryCity : '',
        paymentMethod: data.paymentMethod === 'pago_destino' ? 'pago_destino' : 'qr',
        subtotal: Number(data.subtotal) || 0,
        discountAmount: Number(data.discountAmount) || 0,
        shippingCost: Number(data.shippingCost) || 0,
        total: Number(data.total) || 0,
        currency: normalizeCurrency(typeof data.currency === 'string' ? data.currency : 'Bs.'),
        promoCode: typeof data.promoCode === 'string' ? data.promoCode : '',
        itemCount: Number(data.itemCount) || 1,
        status:
          data.status === 'confirmed' || data.status === 'cancelled' ? data.status : 'pending',
        createdAtMs,
      });
    });

    // Sort client-side by newest first (avoids requiring composite index on first deploy)
    return orders.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelUserOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
