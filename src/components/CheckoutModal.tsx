import React, { useEffect, useState } from 'react';
import { CartItem, DiscountInfo } from '../types';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  QrCode,
  Upload,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { createOrderRecord } from '../services/firestoreService';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  discountInfo: DiscountInfo | null;
  promoCode: string;
  onClearCart: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  discountInfo,
  promoCode,
  onClearCart,
}) => {
  const { user, privateInfo, updatePrivateInfo } = useAuth();
  const [step, setStep] = useState<'form' | 'processing'>('form');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    deliveryMethod: 'sucre',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'qr',
    cardNumber: '',
    cardExp: '',
    cardCvc: '',
    receiptName: '',
    mapsLink: ''
  });

  useEffect(() => {
    if (!isOpen || !user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.displayName || '',
      email: prev.email || privateInfo?.email || user.email || '',
      phone: prev.phone || privateInfo?.phone || '',
      address: prev.address || privateInfo?.address || '',
      city: prev.city || privateInfo?.city || '',
      mapsLink: prev.mapsLink || privateInfo?.mapsLink || '',
    }));
  }, [isOpen, user, privateInfo]);

  const primaryCurrency = items[0]?.product.currency || 'Bs.';
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const rawDiscount = discountInfo
    ? discountInfo.type === 'fixed_pack'
      ? totalQty >= 2
        ? discountInfo.value
        : 0
      : discountInfo.type === 'percent'
      ? rawSubtotal * (discountInfo.value / 100)
      : items.reduce(
          (sum, item) =>
            sum +
            (['sauces', 'accessories'].includes(item.product.category) ? 0 : discountInfo.value) *
              item.quantity,
          0
        )
    : 0;
  const discountAmount = primaryCurrency === 'Bs.' ? Math.min(30, rawDiscount) : rawDiscount;
  const shippingCost = rawSubtotal >= 250 || rawSubtotal === 0 ? 0 : primaryCurrency === 'Bs.' ? 20 : 4.99;
  const grandTotal = Math.max(0, rawSubtotal - discountAmount + shippingCost);

  const formatPrice = (amount: number) => {
    if (primaryCurrency === 'Bs.') {
      return `${amount % 1 === 0 ? amount : amount.toFixed(2)} Bs.`;
    }
    return `${primaryCurrency}${amount.toFixed(2)}`;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');

    const generatedId = `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    if (user && user.emailVerified && items.length > 0) {
      try {
        await Promise.all([
          createOrderRecord(user.uid, {
            orderNumber: generatedId,
            customerName: formData.name,
            deliveryMethod: formData.deliveryMethod === 'nacional' ? 'nacional' : 'sucre',
            deliveryCity: formData.deliveryMethod === 'sucre' ? 'Sucre' : formData.city,
            paymentMethod: formData.paymentMethod === 'pago_destino' ? 'pago_destino' : 'qr',
            subtotal: rawSubtotal,
            discountAmount,
            shippingCost,
            total: grandTotal,
            currency: primaryCurrency,
            promoCode,
            items,
          }),
          updatePrivateInfo({
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.deliveryMethod === 'sucre' ? 'Sucre' : formData.city,
            mapsLink: formData.mapsLink,
          }),
        ]);
      } catch (err) {
        console.error('Failed to persist order in Firestore:', err);
      }
    }

    const phone = "59174409120"; 
    
    let message = `*NUEVO PEDIDO - NEOSUPP*\n`;
    message += `*ID:* ${generatedId}\n\n`;

    message += `*DATOS DEL CLIENTE:*\n`;
    message += `Nombre: ${formData.name}\n`;
    message += `Teléfono: ${formData.phone}\n`;
    message += `Email: ${formData.email}\n\n`;

    message += `*ENVÍO:*\n`;
    if (formData.deliveryMethod === 'sucre') {
      message += `Método: Delivery (Sucre)\n`;
      message += `Dirección: ${formData.address}\n`;
      if (formData.mapsLink) {
        message += `Ubicación (Maps): ${formData.mapsLink}\n`;
      }
      message += `\n`;
    } else {
      message += `Método: Envío Nacional\n`;
      message += `Ciudad: ${formData.city}\n`;
      message += `Agencia/Dirección: ${formData.address}\n\n`;
    }

    message += `*DETALLE DEL PEDIDO:*\n`;
    items.forEach(item => {
      message += `- ${item.quantity}x ${item.product.name} (${item.size}) - ${item.price * item.quantity} ${item.product.currency}\n`;
    });
    if (promoCode && discountAmount > 0) {
      message += `\n*Descuento Pack:* Código [${promoCode.toUpperCase()}] aplicado (-${formatPrice(discountAmount)})\n`;
    }
    
    message += `\n*PAGO:*\n`;
    const methodText = formData.paymentMethod === 'qr' ? 'Pago QR' : 'Pago contra entrega (Efectivo/QR)';
    message += `Método: ${methodText}\n`;
    message += `*Total ${formData.paymentMethod === 'pago_destino' ? 'a Pagar' : 'Pagado'}:* ${formatPrice(grandTotal)} ${primaryCurrency === 'Bs.' ? 'BOB' : 'USD'}\n`;
    
    message += `\n*COMUNIDAD NEOATHLETE:*\n`;
    message += `Link del grupo VIP: https://chat.whatsapp.com/EHkGM1909ur9QA8JFFsOo1\n`;

    if (formData.paymentMethod !== 'pago_destino') {
      message += `\n*ATENCIÓN:*\n`;
      if (formData.receiptName) {
        message += `Por favor, asegúrate de adjuntar la captura de tu comprobante en este chat para procesar la orden.\n`;
      } else {
        message += `Aún no has adjuntado el comprobante de pago. Por favor envíalo en este chat.\n`;
      }
    } else {
      message += `\n*ATENCIÓN:*\n`;
      message += `Recuerda tener el dinero exacto o disponibilidad para pago QR al momento de la entrega.\n`;
    }

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');

    setTimeout(() => {
      onClearCart();
      setStep('form');
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-4 sm:p-6 py-10">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/35 dark:bg-black/70 backdrop-blur-[3px]"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass-sheet border border-white/75 dark:border-white/10 text-[#111111] dark:text-[#F5F5F7] w-full max-w-3xl rounded-[28px] relative overflow-hidden z-10"
          >
            {/* Header */}
            <div className="px-6 sm:px-8 py-5 border-b border-[#EFEFEF] dark:border-[#23232A] flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#111111] dark:text-[#F5F5F7]">
                Checkout · NEOSUPP
              </span>
              <button
                onClick={onClose}
                aria-label="Cerrar checkout"
                className="p-2 -mr-2 text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.8} />
              </button>
            </div>

            {step === 'form' && (
              <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 space-y-6">
                <div className="flex items-end justify-between border-b border-[#F3F4F6] dark:border-[#23232A] pb-4 gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-none">
                      Despacho y pago
                    </h2>
                    <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF] mt-1.5">
                      Completa tus datos para confirmar tu orden por WhatsApp.
                    </p>
                  </div>
                  <span className="font-display text-2xl font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums hidden sm:block">
                    {formatPrice(grandTotal)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Shipping */}
                  <div className="space-y-4">
                    <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                      01 · Envío
                    </span>

                    <div className="flex gap-2 bg-[#F3F4F6] dark:bg-[#1E1E24] p-1 rounded-full">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, deliveryMethod: 'sucre' })}
                        className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          formData.deliveryMethod === 'sucre'
                            ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                            : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        Delivery Sucre
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (formData.paymentMethod === 'pago_destino') {
                            setFormData({ ...formData, deliveryMethod: 'nacional', paymentMethod: 'qr' });
                          } else {
                            setFormData({ ...formData, deliveryMethod: 'nacional' });
                          }
                        }}
                        className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          formData.deliveryMethod === 'nacional'
                            ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                            : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        Envío Nacional
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Nombre completo</label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Email</label>
                        <input
                          type="email"
                          required
                          maxLength={120}
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Teléfono móvil</label>
                        <input
                          type="tel"
                          required
                          maxLength={30}
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                        />
                      </div>

                      {formData.deliveryMethod === 'sucre' ? (
                        <>
                          <div>
                            <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Dirección de entrega</label>
                            <input
                              type="text"
                              required
                              maxLength={200}
                              placeholder="Ej. Calle Junín #123"
                              value={formData.address}
                              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                              className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] placeholder-[#9CA3AF] dark:placeholder-[#52525B] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                            />
                          </div>
                          <div>
                            <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">
                              Enlace de Google Maps (opcional)
                            </label>
                            <input
                              type="url"
                              maxLength={400}
                              placeholder="https://maps.google.com/..."
                              value={formData.mapsLink || ''}
                              onChange={(e) => setFormData({ ...formData, mapsLink: e.target.value })}
                              className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] placeholder-[#9CA3AF] dark:placeholder-[#52525B] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Departamento / Ciudad</label>
                            <input
                              type="text"
                              required
                              maxLength={80}
                              placeholder="Ej. La Paz, Cochabamba..."
                              value={formData.city}
                              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                              className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] placeholder-[#9CA3AF] dark:placeholder-[#52525B] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                            />
                          </div>
                          <div>
                            <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">Agencia o terminal</label>
                            <input
                              type="text"
                              required
                              maxLength={200}
                              placeholder="Ej. Terminal de buses"
                              value={formData.address}
                              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                              className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] placeholder-[#9CA3AF] dark:placeholder-[#52525B] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#191920] focus:outline-none transition-colors"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="space-y-4">
                    <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                      02 · Método de pago
                    </span>

                    <div className={`grid ${formData.deliveryMethod === 'sucre' ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, paymentMethod: 'qr' })}
                        className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          formData.paymentMethod === 'qr' || formData.paymentMethod === 'studio'
                            ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] border-[#111111] dark:border-[#F5F5F7]'
                            : 'bg-[#F8F9FA] dark:bg-[#1C1C22] text-[#6B7280] dark:text-[#9CA3AF] border-[#E5E7EB] dark:border-[#2A2A32] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <QrCode className="w-5 h-5" />
                        <span>Pago QR</span>
                      </button>

                      {formData.deliveryMethod === 'sucre' && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, paymentMethod: 'pago_destino' })}
                          className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                            formData.paymentMethod === 'pago_destino'
                              ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] border-[#111111] dark:border-[#F5F5F7]'
                              : 'bg-[#F8F9FA] dark:bg-[#1C1C22] text-[#6B7280] dark:text-[#9CA3AF] border-[#E5E7EB] dark:border-[#2A2A32] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>En destino</span>
                        </button>
                      )}
                    </div>

                    {(formData.paymentMethod === 'qr' || formData.paymentMethod === 'studio') && (
                      <div className="p-4 bg-[#F8F9FA] dark:bg-[#1C1C22] rounded-2xl flex flex-col items-center gap-3 text-xs">
                        <div className="w-40 h-40 bg-white rounded-xl p-2 flex items-center justify-center border border-[#EFEFEF] dark:border-[#2E2E36]">
                          <img
                            src="/images/products/pago-qr.jpeg"
                            alt="Código QR de Pago"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                        <p className="text-[#111111] dark:text-[#F5F5F7] font-semibold">Escanea para pagar</p>
                        <p className="text-[#8E939C] dark:text-[#9CA3AF] text-center max-w-[210px] leading-relaxed">
                          Envía el comprobante por WhatsApp al confirmar tu orden.
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#F0F1F3] dark:border-[#23232A]">
                      <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block mb-2">
                        03 · Comprobante
                      </span>

                      {formData.paymentMethod === 'pago_destino' ? (
                        <div className="p-3 rounded-2xl bg-[#F8F9FA] dark:bg-[#1C1C22] flex items-center justify-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          <ShieldCheck className="w-4 h-4 text-[#111111] dark:text-[#F5F5F7]" />
                          <span>No requerido para pago en destino</span>
                        </div>
                      ) : (
                        <label className="cursor-pointer block">
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setFormData({ ...formData, receiptName: e.target.files[0].name });
                              }
                            }}
                          />
                          <div
                            className={`p-3.5 rounded-2xl border border-dashed flex items-center justify-center gap-2 text-xs font-medium transition-colors ${
                              formData.receiptName
                                ? 'border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#93C5FD]'
                                : 'border-[#D4D7DD] dark:border-[#3F3F46] text-[#6B7280] dark:text-[#9CA3AF] hover:border-[#111111] dark:hover:border-[#F5F5F7] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                            }`}
                          >
                            {formData.receiptName ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="truncate max-w-[200px]">{formData.receiptName}</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4" />
                                <span>Subir comprobante QR</span>
                              </>
                            )}
                          </div>
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t border-[#EFEFEF] dark:border-[#23232A] pt-4 space-y-2">
                  <div className="flex justify-between items-center text-xs text-[#8E939C] dark:text-[#9CA3AF]">
                    <span>Artículos ({items.length})</span>
                    {promoCode && (
                      <span className="text-[#3B82F6] dark:text-[#60A5FA] font-semibold">
                        Promo {promoCode}
                      </span>
                    )}
                  </div>
                  <div className="max-h-24 overflow-y-auto space-y-1">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-[#374151] dark:text-[#D1D5DB]">
                        <span>
                          {item.quantity}× {item.product.name} ({item.size})
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-2">
                  <span className="flex items-center gap-1.5 text-xs text-[#8E939C] dark:text-[#9CA3AF]">
                    <ShieldCheck className="w-4 h-4 text-[#111111] dark:text-[#F5F5F7]" />
                    <span>Confirmación segura vía WhatsApp</span>
                  </span>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-6 py-3 rounded-full text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="editorial-blue-pill flex-1 sm:flex-none px-8 py-3.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Confirmar ({formatPrice(grandTotal)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </form>
            )}

            {step === 'processing' && (
              <div className="p-16 text-center space-y-5">
                <div className="w-12 h-12 border-2 border-[#E5E7EB] dark:border-[#2E2E36] border-t-[#3B82F6] rounded-full animate-spin mx-auto" />
                <h3 className="font-display text-2xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase">
                  Procesando pedido
                </h3>
                <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">
                  Redirigiendo a WhatsApp para finalizar tu compra...
                </p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
