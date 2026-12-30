import React, { useEffect, useState } from 'react';
import { CartItem, DiscountInfo } from '../types';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimatedNumber } from './AnimatedNumber';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: (appliedDiscount: DiscountInfo | null, promoCode: string) => void;
  initialPromoCode?: string;
  initialDiscount?: DiscountInfo | null;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  initialPromoCode,
  initialDiscount,
}) => {
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [discountInfo, setDiscountInfo] = useState<DiscountInfo | null>(null);
  const touchStartRef = React.useRef<{ startX: number; startY: number } | null>(null);

  useEffect(() => {
    if (initialPromoCode && initialDiscount) {
      setAppliedPromo(initialPromoCode);
      setDiscountInfo(initialDiscount);
      setPromoError(null);
    }
  }, [initialPromoCode, initialDiscount]);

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

  const formatAmount = (amount: number) => {
    if (primaryCurrency === 'Bs.') {
      return `${amount % 1 === 0 ? amount : amount.toFixed(2)}`;
    }
    return amount.toFixed(2);
  };

  const currencyPrefix = primaryCurrency === 'Bs.' ? '' : primaryCurrency;
  const currencySuffix = primaryCurrency === 'Bs.' ? ' Bs.' : '';

  const handleApplyPromo = () => {
    setPromoError(null);
    const code = promoCodeInput.trim().toUpperCase();
    if (totalQty < 2) {
      setPromoError('Las promos solo aplican en pack (agrega 2 o más unidades).');
      return;
    }
    if (code === 'PACK30') {
      setAppliedPromo(code);
      setDiscountInfo({ type: 'fixed_pack', value: 30 });
      setPromoCodeInput('');
    } else if (code === 'PACK25') {
      setAppliedPromo(code);
      setDiscountInfo({ type: 'fixed_pack', value: 25 });
      setPromoCodeInput('');
    } else if (code === 'PACK20') {
      setAppliedPromo(code);
      setDiscountInfo({ type: 'fixed_pack', value: 20 });
      setPromoCodeInput('');
    } else if (
      code === 'OBSIDIAN' ||
      code === 'OBSIDIAN20' ||
      code === 'NEO20' ||
      code === 'NEONUTRICION' ||
      code === 'NEONUTRICION20' ||
      code === 'DRAGON20' ||
      code === 'NEO10' ||
      code === 'NEONUTRICION10' ||
      code === 'DRAGON10' ||
      code === 'ELITE10' ||
      code === 'JESUS10'
    ) {
      setAppliedPromo(code);
      setDiscountInfo({ type: 'fixed_pack', value: 30 });
      setPromoCodeInput('');
    } else {
      setPromoError('Código inválido. Usa PACK30, PACK25 o PACK20 (en packs).');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountInfo(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 dark:bg-black/60 backdrop-blur-[4px]"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-6">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onTouchStart={(e) => {
                if (e.touches.length !== 1) return;
                touchStartRef.current = {
                  startX: e.touches[0].clientX,
                  startY: e.touches[0].clientY,
                };
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                if (!start || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - start.startX;
                const dy = e.changedTouches[0].clientY - start.startY;
                if (dx > 65 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                  onClose();
                }
              }}
              className="w-screen max-w-md liquid-glass-sheet border-l border-white/70 dark:border-white/10 text-[#111111] dark:text-[#F5F5F7] flex flex-col justify-between relative will-change-transform"
            >
              {/* Top Bar */}
              <div className="border-b border-[#EFEFEF] dark:border-[#23232A] px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#111111] dark:text-[#F5F5F7]">
                    Tu carrito
                  </span>
                  <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF] tabular-nums inline-flex items-center">
                    (<AnimatedNumber value={items.reduce((s, i) => s + i.quantity, 0)} />)
                  </span>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Cerrar carrito"
                  className="p-2 -mr-2 text-[#8E939C] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.8} />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#F0F1F3] dark:divide-[#1F1F26]">
                {items.length === 0 ? (
                  <div className="text-center py-20 space-y-5">
                    <ShoppingBag className="w-10 h-10 text-[#D4D7DD] dark:text-[#3F3F46] mx-auto" strokeWidth={1.4} />
                    <div className="space-y-1.5">
                      <p className="font-display text-xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase">
                        Tu carrito está vacío
                      </p>
                      <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">
                        Explora el catálogo para agregar productos.
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="editorial-blue-pill mt-2 px-8 py-3 text-xs font-semibold cursor-pointer"
                    >
                      Ver catálogo
                    </button>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {items.map((item, index) => (
                      <motion.div
                        key={`${item.product.id}-${item.flavor}-${item.size}-${index}`}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.2 }}
                        className="py-5"
                      >
                        <div className="flex gap-4">
                          <div className="w-20 h-20 rounded-2xl bg-[#F8F9FA] dark:bg-[#191920] flex items-center justify-center p-2 shrink-0">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-full h-full object-contain"
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-display text-sm font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-snug">
                                {item.product.name}
                              </h4>
                              <button
                                onClick={() => onRemoveItem(index)}
                                aria-label="Eliminar artículo"
                                className="text-[#B5B9C0] dark:text-[#52525B] hover:text-[#EF4444] dark:hover:text-[#F87171] transition-colors p-0.5 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-2 text-[11px] text-[#8E939C] dark:text-[#9CA3AF]">
                              {item.flavor !== 'DEFAULT' && <span>{item.flavor}</span>}
                              {item.flavor !== 'DEFAULT' && item.size !== 'STANDARD' && <span>·</span>}
                              {item.size !== 'STANDARD' && <span>{item.size}</span>}
                            </div>

                            <div className="flex justify-between items-center pt-2">
                              <div className="flex items-center gap-2.5 border border-[#E5E7EB] dark:border-[#2E2E36] rounded-full px-2 py-1">
                                <button
                                  onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                                  aria-label="Restar"
                                  className="text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] active:scale-90 transition-all cursor-pointer px-1"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] min-w-[16px] flex justify-center tabular-nums">
                                  <AnimatedNumber value={item.quantity} />
                                </span>
                                <button
                                  onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                                  aria-label="Sumar"
                                  className="text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] active:scale-90 transition-all cursor-pointer px-1"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                                <AnimatedNumber
                                  value={item.price * item.quantity}
                                  prefix={item.product.currency === 'Bs.' ? '' : item.product.currency}
                                  suffix={item.product.currency === 'Bs.' ? ' Bs.' : ''}
                                  format={(val) =>
                                    item.product.currency === 'Bs.'
                                      ? `${val % 1 === 0 ? val : val.toFixed(2)}`
                                      : val.toFixed(2)
                                  }
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              {/* Bottom Summary & Checkout */}
              {items.length > 0 && (
                <div className="bg-[#F8F9FA] dark:bg-[#16161B] border-t border-[#EFEFEF] dark:border-[#26262E] p-6 space-y-5">
                  {/* Promo Code Input */}
                  <div className="space-y-1.5">
                    {appliedPromo ? (
                      <div className="flex items-center justify-between bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] rounded-full px-4 py-2 text-xs font-medium">
                        <div className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-[#3B82F6]" />
                          <span>
                            {appliedPromo}{' '}
                            {discountAmount > 0
                              ? `(-${formatAmount(discountAmount)} Bs.)`
                              : '(agrega 2+ uds)'}
                          </span>
                        </div>
                        <button
                          onClick={handleRemovePromo}
                          className="text-[11px] text-white/70 dark:text-[#0B0B0D]/70 hover:text-white dark:hover:text-[#0B0B0D] underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Código promocional"
                          value={promoCodeInput}
                          onChange={(e) => setPromoCodeInput(e.target.value)}
                          className="flex-1 bg-white dark:bg-[#0F0F13] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F7] uppercase placeholder:normal-case placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#111111] dark:focus:border-[#3B82F6] transition-colors"
                        />
                        <button
                          onClick={handleApplyPromo}
                          className="px-5 py-2.5 rounded-full bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-xs font-semibold hover:bg-[#3B82F6] dark:hover:bg-[#3B82F6] dark:hover:text-white transition-colors cursor-pointer shrink-0"
                        >
                          Aplicar
                        </button>
                      </div>
                    )}
                    {promoError && (
                      <p className="text-[11px] text-[#EF4444] dark:text-[#F87171] pl-3">{promoError}</p>
                    )}
                  </div>

                  {/* Cost Calculations */}
                  <div className="space-y-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="text-[#111111] dark:text-[#F5F5F7] font-medium tabular-nums">
                        <AnimatedNumber
                          value={rawSubtotal}
                          prefix={currencyPrefix}
                          suffix={currencySuffix}
                          format={formatAmount}
                        />
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-[#3B82F6] dark:text-[#60A5FA] font-medium">
                        <span>Descuento promo</span>
                        <span className="tabular-nums">
                          <AnimatedNumber
                            value={discountAmount}
                            prefix={`-${currencyPrefix}`}
                            suffix={currencySuffix}
                            format={formatAmount}
                          />
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Envío express</span>
                      <span className="text-[#111111] dark:text-[#F5F5F7] font-medium tabular-nums">
                        {shippingCost === 0 ? (
                          'Gratis'
                        ) : (
                          <AnimatedNumber
                            value={shippingCost}
                            prefix={currencyPrefix}
                            suffix={currencySuffix}
                            format={formatAmount}
                          />
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-3 border-t border-[#E5E7EB] dark:border-[#26262E] text-[#111111] dark:text-[#F5F5F7]">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280] dark:text-[#9CA3AF]">
                        Total
                      </span>
                      <span className="font-display text-2xl font-bold tabular-nums">
                        <AnimatedNumber
                          value={grandTotal}
                          prefix={currencyPrefix}
                          suffix={`${currencySuffix} ${primaryCurrency === 'Bs.' ? 'BOB' : 'USD'}`}
                          format={formatAmount}
                        />
                      </span>
                    </div>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    onClick={() => onProceedToCheckout(discountInfo, appliedPromo || '')}
                    className="editorial-blue-pill w-full font-semibold text-sm py-3.5 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Proceder al checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8E939C] dark:text-[#9CA3AF]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#111111] dark:text-[#F5F5F7]" />
                    <span>Pedido protegido y verificado</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
