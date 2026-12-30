/**
 * Security Rules Specification Verification Matrix for NEOSUPP.
 * Documents all "Dirty Dozen" adversarial payloads that DRAFT_firestore.rules / firestore.rules
 * must reject with PERMISSION_DENIED.
 *
 * Run against the Firestore Emulator with @firebase/rules-unit-testing if installed locally.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedRuleRejection: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read of user profile',
    path: 'users/userA',
    operation: 'get',
    authUid: null,
    emailVerified: false,
    expectedRuleRejection: 'isOwner(userId) requires request.auth != null',
  },
  {
    id: 2,
    name: 'Cross-user PII read',
    path: 'users/userA/private/info',
    operation: 'get',
    authUid: 'userB',
    emailVerified: true,
    expectedRuleRejection: 'isOwner(userId) rejects userB reading userA private info',
  },
  {
    id: 3,
    name: 'Unverified email write to user profile',
    path: 'users/userA',
    operation: 'create',
    authUid: 'userA',
    emailVerified: false,
    payload: {
      userId: 'userA',
      displayName: 'Test',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedRuleRejection: 'isVerified() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Identity spoofing on cart create',
    path: 'users/userB/cart/item1',
    operation: 'create',
    authUid: 'userB',
    emailVerified: true,
    payload: {
      userId: 'userA',
      productId: 'creatine-monohydrate',
      productName: 'Creatine',
      flavor: 'DEFAULT',
      size: '30 serv',
      quantity: 1,
      unitPrice: 250,
      currency: 'Bs.',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedRuleRejection: 'data.userId == request.auth.uid && data.userId == userId',
  },
  {
    id: 5,
    name: 'Shadow field injection on profile create',
    path: 'users/userA',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: {
      userId: 'userA',
      displayName: 'Attacker',
      role: 'admin',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedRuleRejection: 'data.keys().hasOnly(...) rejects shadow field role',
  },
  {
    id: 6,
    name: 'ID poisoning on order create',
    path: `orders/${'a'.repeat(200)}`,
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    expectedRuleRejection: 'isValidId(orderId) rejects IDs > 128 chars',
  },
  {
    id: 7,
    name: 'Value poisoning on cart quantity',
    path: 'users/userA/cart/item1',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    payload: { quantity: 99999 },
    expectedRuleRejection: 'isValidCartItem enforces data.quantity is int && data.quantity <= 99',
  },
  {
    id: 8,
    name: 'Forged client timestamp on order create',
    path: 'orders/ord1',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedRuleRejection: 'isValidTimestamp enforces ts == request.time',
  },
  {
    id: 9,
    name: 'State shortcutting on order create',
    path: 'orders/ord1',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { status: 'confirmed' },
    expectedRuleRejection: "incoming().status == 'pending' on create",
  },
  {
    id: 10,
    name: 'Terminal state mutation on cancelled order',
    path: 'orders/ord1',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    payload: { status: 'pending' },
    expectedRuleRejection: "existing().status == 'pending' prevents re-opening cancelled orders",
  },
  {
    id: 11,
    name: 'Orphaned order item create',
    path: 'orders/nonexistent/items/item1',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    expectedRuleRejection: 'getAfter(/databases/$(database)/documents/orders/$(orderId)).data.userId == request.auth.uid',
  },
  {
    id: 12,
    name: 'Blanket list query on orders',
    path: 'orders',
    operation: 'list',
    authUid: 'userA',
    emailVerified: true,
    expectedRuleRejection: 'allow list requires existing().userId == request.auth.uid',
  },
];
