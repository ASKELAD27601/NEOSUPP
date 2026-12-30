import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  Plus,
  Minus,
  Check,
  ChevronDown,
  SlidersHorizontal,
  X,
  Droplets,
  Clock,
  AlertTriangle,
  Gift,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import TextAnimation from './TextAnimation';
import { AnimatedNumber } from './AnimatedNumber';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  onSelectProduct: (id: string | null) => void;
  onAddToCart: (product: Product, flavor: string, size: string, quantity: number) => void;
  onBuyNow: (product: Product, flavor: string, size: string, quantity: number) => void;
}

const CATEGORY_BIG_WORD: Record<string, string> = {
  creatine: 'CREATINE',
  'creatine-flavored': 'CREATINE',
  isolate: 'PROTEIN',
  protein: 'PROTEIN',
  blend: 'PROTEIN',
  'pre-workout': 'PREWORK',
  combo: 'COMBO',
  accessories: 'GEAR',
  snacks: 'SNACKS',
  sauces: 'SAUCE',
  wellness: 'HEALTH',
  burners: 'BURN',
  diuretics: 'PURE',
};

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  allProducts,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedFlavor, setSelectedFlavor] = useState<string>(
    product.flavors?.[0] || product.currentFlavor || 'DEFAULT'
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes?.[0] || product.currentSize || 'STANDARD'
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [showSpecs, setShowSpecs] = useState<boolean>(false);
  const [showBenefits, setShowBenefits] = useState<boolean>(false);
  const [showUsage, setShowUsage] = useState<boolean>(false);
  const [showNutrition, setShowNutrition] = useState<boolean>(false);
  const [showShipping, setShowShipping] = useState<boolean>(false);
  const [infoModalOpen, setInfoModalOpen] = useState<boolean>(false);
  const [addedToast, setAddedToast] = useState<boolean>(false);

  const activeThumbRef = useRef<HTMLButtonElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);

  // Ensure product view always starts cleanly at the very top of the page before paint
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [product.id]);

  // Sync state if product changes
  useEffect(() => {
    setSelectedFlavor(product.flavors?.[0] || product.currentFlavor || 'DEFAULT');
    setSelectedSize(product.sizes?.[0] || product.currentSize || 'STANDARD');
    setQuantity(1);
    setShowSpecs(false);
    setShowBenefits(false);
    setShowUsage(false);
    setShowNutrition(false);
    setShowShipping(false);
    setInfoModalOpen(false);

    // Scroll only the horizontal thumbnail bar, never the vertical document viewport
    const strip = thumbStripRef.current;
    const thumb = activeThumbRef.current;
    if (strip && thumb) {
      const targetLeft = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;
      strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [product.id]);

  const handleAddToCart = () => {
    onAddToCart(product, selectedFlavor, selectedSize, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const handleBuyNow = () => {
    onBuyNow(product, selectedFlavor, selectedSize, quantity);
  };

  const currentFlavorTheme = product.flavorThemes?.[selectedFlavor];
  const currentSizeSpec = product.sizeSpecs?.[selectedSize];
  const activePrice = product.sizePrices?.[selectedSize] ?? product.price;
  const activeOriginalPrice =
    product.sizeOriginalPrices?.[selectedSize] ?? product.originalPrice;
  const activeProductImage =
    product.flavorImages?.[selectedFlavor] ||
    currentFlavorTheme?.image ||
    product.sizeImages?.[selectedSize] ||
    product.image;

  const activeIndex = Math.max(
    0,
    allProducts.findIndex((p) => p.id === product.id)
  );
  const watermarkWord = CATEGORY_BIG_WORD[product.category] || 'NEOSUPP';

  const formatMoney = (val: number) =>
    product.currency === 'Bs.' ? `${val} ${product.currency}` : `${product.currency}${val.toFixed(0)}`;

  return (
    <div className="w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] transition-colors duration-200">
      {/* ================================================================
          MAIN EDITORIAL PRODUCT STAGE (Exact reference aesthetic)
         ================================================================ */}
      <section className="relative w-full min-h-[calc(100vh-80px)] flex flex-col justify-between overflow-hidden bg-white dark:bg-[#0B0B0D]">
        {/* Giant vertical ultra-light gray background word */}
        <div
          aria-hidden="true"
          className="editorial-vertical-word absolute left-2 sm:left-10 md:left-[12%] top-1/2 -translate-y-1/2 text-[96px] sm:text-[148px] md:text-[190px] z-0 opacity-90"
        >
          {watermarkWord}
        </div>

        {/* Center Main Grid */}
        <div className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 md:px-10 py-6 md:py-10 flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* LEFT / CENTER: Product Tub with Floor Reflection */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
              <div className="relative w-full max-w-[440px] flex flex-col items-center">

                {/* Product Showcase Container */}
                <div
                  className={`relative z-10 w-full h-[290px] sm:h-[380px] md:h-[440px] flex items-center justify-center editorial-float ${
                    product.category === 'combo' && product.secondaryImage && !product.tertiaryImage
                      ? 'gap-2'
                      : ''
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="editorial-stage-glow pointer-events-none absolute inset-4 rounded-full"
                  />
                  {product.soldOut && (
                    <span className="absolute top-6 right-6 z-30 bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-xs font-bold tracking-[0.22em] uppercase px-4 py-2 rounded-full">
                      SOLD OUT
                    </span>
                  )}
                  <motion.img
                    key={activeProductImage}
                    initial={{ scale: 0.96, opacity: 0, y: 8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    src={activeProductImage}
                    alt={`${product.name} - ${selectedSize || selectedFlavor}`}
                    className={`
                      ${product.category === 'combo' && product.secondaryImage && !product.tertiaryImage ? 'w-1/2' : ''}
                      ${product.category === 'combo' && product.tertiaryImage ? 'w-[55%] z-30' : ''}
                      ${!product.secondaryImage && !product.tertiaryImage ? 'w-auto max-w-[85%]' : ''}
                      ${product.soldOut ? 'grayscale opacity-60' : ''}
                      max-h-full object-contain editorial-tub-shadow will-change-transform
                    `}
                  />
                  {product.category === 'combo' && product.secondaryImage && (
                    <motion.img
                      key={product.secondaryImage}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.26, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                      src={product.secondaryImage}
                      alt="Extra product"
                      className={`
                        ${product.category === 'combo' && product.tertiaryImage ? 'w-[35%] -ml-12 z-20 scale-95' : 'w-1/2'}
                        max-h-full object-contain editorial-tub-shadow will-change-transform
                      `}
                    />
                  )}
                  {product.category === 'combo' && product.tertiaryImage && (
                    <motion.img
                      key={product.tertiaryImage}
                      initial={{ scale: 0.94, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.26, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
                      src={product.tertiaryImage}
                      alt="Third product"
                      className="w-[28%] -ml-10 z-10 scale-75 max-h-full object-contain editorial-tub-shadow will-change-transform"
                    />
                  )}
                </div>

                {/* Realistic Soft Floor Shadow + Subtle Mirror Reflection */}
                <div className="w-56 sm:w-72 h-5 rounded-full editorial-floor-oval editorial-shadow-breathe -mt-3" />
                <div className="hidden sm:flex justify-center h-14 overflow-hidden -mt-1 w-full pointer-events-none">
                  <img
                    src={activeProductImage}
                    alt=""
                    aria-hidden="true"
                    className="h-44 object-contain editorial-tub-reflection"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT: Clean Editorial Info, Inline Weight Selector, Price & Blue Pill Add to Cart */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6 lg:pl-4"
            >
              {/* Brand / Series */}
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] uppercase text-[#111111] dark:text-[#F5F5F7]">
                  <span>{product.brand || 'NEOSUPP'}</span>
                  <span className="text-[#D4D7DD] dark:text-[#3F3F46] font-light">|</span>
                  <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] tracking-[0.14em]">
                    {product.series}
                  </span>
                </div>

                {/* Bold Product Name */}
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-[1.06] tracking-tight max-w-md">
                  <TextAnimation key={product.id} divideBy="word" delay={0.04}>
                    {product.name}
                  </TextAnimation>
                </h1>
              </div>

              {/* Minimal Inline Weight / Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-1">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`text-sm sm:text-[15px] tracking-wide transition-colors duration-150 cursor-pointer pb-1 border-b ${
                          isSelected
                            ? 'text-[#111111] dark:text-[#F5F5F7] font-semibold border-[#111111] dark:border-[#F5F5F7]'
                            : 'text-[#B5B9C0] dark:text-[#71717A] font-normal border-transparent hover:text-[#6B7280] dark:hover:text-[#D1D5DB]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Subtle Inline Flavor Selector (keeps flavor state 100% intact) */}
              {product.flavors && product.flavors.length > 1 && (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 max-w-sm">
                  {product.flavors.map((flavor) => {
                    const fTheme = product.flavorThemes?.[flavor];
                    const isSelected = selectedFlavor === flavor;
                    return (
                      <button
                        key={flavor}
                        type="button"
                        onClick={() => setSelectedFlavor(flavor)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                          isSelected
                            ? 'liquid-glass-pill text-[#111111] dark:text-[#F5F5F7] font-semibold ring-1 ring-[#111111]/20 dark:ring-white/25'
                            : 'border border-[#ECEEEF] dark:border-[#2A2A32] text-[#8E939C] dark:text-[#9CA3AF] hover:border-[#D4D7DD] dark:hover:border-[#52525B] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: fTheme?.color || '#3B82F6' }}
                        />
                        <span>{flavor}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Large Clean Price */}
              <div className="pt-2 space-y-2">
                <div className="flex items-baseline justify-center lg:justify-start gap-3 flex-wrap">
                  <span className="font-display text-4xl sm:text-[42px] font-medium text-[#111111] dark:text-[#F5F5F7] tabular-nums tracking-tight leading-none">
                    <AnimatedNumber
                      value={activePrice * quantity}
                      prefix={product.currency === 'Bs.' ? '' : product.currency}
                      suffix={product.currency === 'Bs.' ? ` ${product.currency}` : ''}
                    />
                  </span>
                  {activeOriginalPrice && (
                    <span className="text-lg text-[#B5B9C0] dark:text-[#52525B] line-through tabular-nums">
                      {formatMoney(activeOriginalPrice * quantity)}
                    </span>
                  )}
                  {quantity > 1 && (
                    <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF] tabular-nums font-medium">
                      ({quantity} × {formatMoney(activePrice)})
                    </span>
                  )}
                </div>

                {product.brand === 'DRAGON PHARMA' && product.category !== 'sauces' && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] dark:text-[#60A5FA]">
                    <Gift className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>Incluye accesorio gratis</span>
                  </p>
                )}

                {/* Subtle Quantity Stepper */}
                <div className="inline-flex items-center gap-4 pt-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Disminuir cantidad"
                    className="w-7 h-7 rounded-full border border-[#E5E7EB] dark:border-[#2E2E36] flex items-center justify-center hover:border-[#111111] dark:hover:border-[#F5F5F7] hover:text-[#111111] dark:hover:text-[#F5F5F7] active:scale-90 transition-all cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="min-w-[1.5rem] flex justify-center font-semibold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                    <AnimatedNumber value={quantity} />
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Aumentar cantidad"
                    className="w-7 h-7 rounded-full border border-[#E5E7EB] dark:border-[#2E2E36] flex items-center justify-center hover:border-[#111111] dark:hover:border-[#F5F5F7] hover:text-[#111111] dark:hover:text-[#F5F5F7] active:scale-90 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Signature Blue Pill "Add to cart" CTA / SOLD OUT State */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-3 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={product.soldOut}
                  onClick={handleAddToCart}
                  className={`w-full sm:w-auto px-12 py-4 text-sm font-medium tracking-wide inline-flex items-center justify-center gap-2 min-w-[200px] rounded-full ${
                    product.soldOut
                      ? 'bg-[#E5E7EB] dark:bg-[#23232A] text-[#6B7280] dark:text-[#71717A] uppercase tracking-[0.16em] cursor-not-allowed'
                      : 'editorial-blue-pill cursor-pointer'
                  }`}
                >
                  {product.soldOut ? (
                    <span>Sold Out</span>
                  ) : addedToast ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                      <span>Added to cart</span>
                    </>
                  ) : (
                    <span>Add to cart</span>
                  )}
                </button>

                {!product.soldOut && (
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] border-b border-transparent hover:border-[#111111] dark:hover:border-[#F5F5F7] pb-0.5 transition-all cursor-pointer"
                  >
                    Comprar ahora
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* ================================================================
            BOTTOM HORIZONTAL LIQUID GLASS THUMBNAIL NAVIGATION BAR
            (Left filter icon, center muted thumbs w/ active color, right counter)
           ================================================================ */}
        <div className="relative z-20 w-full border-t liquid-glass-bar">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-20 flex items-center justify-between gap-4">
            {/* Left: Catalog / Filter button */}
            <button
              type="button"
              onClick={() => onSelectProduct(null)}
              aria-label="Ver catálogo completo"
              title="Ver catálogo completo"
              className="p-2 text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} />
            </button>

            {/* Center: Scrollable Product Thumbnails */}
            <div
              ref={thumbStripRef}
              data-no-swipe-back="true"
              className="relative flex-1 flex items-center justify-start sm:justify-center gap-3 md:gap-4 overflow-x-auto no-scrollbar py-2 px-2"
            >
              {allProducts.map((item) => {
                const isActive = item.id === product.id;
                return (
                  <button
                    key={item.id}
                    ref={isActive ? activeThumbRef : undefined}
                    type="button"
                    onClick={() => onSelectProduct(item.id)}
                    aria-label={item.name}
                    title={item.name}
                    className={`relative shrink-0 flex items-center justify-center transition-[transform,opacity] duration-200 cursor-pointer ${
                      isActive
                        ? 'w-12 h-14 scale-110 opacity-100 grayscale-0'
                        : 'w-9 h-11 opacity-40 grayscale hover:opacity-85 hover:grayscale-0'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                    {isActive && (
                      <span className="absolute -bottom-1 w-4 h-[2px] rounded-full bg-[#111111] dark:bg-[#F5F5F7]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Discrete Counter (e.g. 10 / 69) */}
            <div className="text-xs text-[#9CA3AF] dark:text-[#71717A] font-medium tabular-nums tracking-[0.1em] shrink-0 text-right min-w-[56px]">
              {activeIndex + 1} / {allProducts.length}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          QUICK INFO MODAL (Triggered by the floating black + button)
         ================================================================ */}
      <AnimatePresence>
        {infoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setInfoModalOpen(false)}
              className="fixed inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-[4px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-lg max-h-[85vh] overflow-y-auto liquid-glass-sheet border border-white/75 dark:border-white/10 rounded-[28px] p-7 sm:p-8 space-y-6 will-change-transform"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                    {product.brand || 'NEOSUPP'} · Información
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase mt-1">
                    {product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInfoModalOpen(false)}
                  className="p-2 -mr-2 -mt-1 text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed">{product.description}</p>

              {/* Specs mini cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.specs.map((spec, idx) => (
                  <div key={idx} className="bg-[#F8F9FA] dark:bg-[#1C1C22] rounded-2xl p-3.5 text-center">
                    <div className="font-display text-xl font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                      {spec.value}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                      {spec.label}
                    </div>
                  </div>
                ))}
              </div>

              {product.nutritionFacts && (
                <div className="space-y-2 border-t border-[#EFEFEF] dark:border-[#26262E] pt-5 text-xs">
                  <div className="flex justify-between font-semibold text-[#111111] dark:text-[#F5F5F7]">
                    <span>Porción sugerida</span>
                    <span>{product.nutritionFacts.servingSize}</span>
                  </div>
                  <div className="flex justify-between text-[#6B7280] dark:text-[#9CA3AF] pb-2 border-b border-[#F3F4F6] dark:border-[#23232A]">
                    <span>Calorías</span>
                    <span className="font-semibold text-[#111111] dark:text-[#F5F5F7]">
                      {product.nutritionFacts.calories}
                    </span>
                  </div>
                  {product.nutritionFacts.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-[#525866] dark:text-[#A1A1AA] py-0.5">
                      <span>{item.name}</span>
                      <span className="font-semibold text-[#111111] dark:text-[#F5F5F7]">{item.amount}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setInfoModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  disabled={product.soldOut}
                  onClick={() => {
                    if (product.soldOut) return;
                    handleAddToCart();
                    setInfoModalOpen(false);
                  }}
                  className={`px-7 py-2.5 text-xs font-semibold rounded-full ${
                    product.soldOut
                      ? 'bg-[#E5E7EB] dark:bg-[#23232A] text-[#6B7280] dark:text-[#71717A] uppercase tracking-wider cursor-not-allowed'
                      : 'editorial-blue-pill cursor-pointer'
                  }`}
                >
                  {product.soldOut ? 'Sold Out' : 'Add to cart'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================================
          BELOW-THE-FOLD EDITORIAL SPECS, BENEFITS & USAGE
          (All existing product data preserved cleanly)
         ================================================================ */}
      <div className="max-w-[1200px] mx-auto px-5 md:px-10 py-10 space-y-6">
        {product.warningBanner && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FEF2F2] dark:bg-[#2A1416] text-[#991B1B] dark:text-[#FCA5A5] text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{product.warningBanner}</p>
          </div>
        )}

        {/* Unified Editorial Accordions */}
        <section className="divide-y divide-[#EFEFEF] dark:divide-[#23232A] border-t border-b border-[#EFEFEF] dark:border-[#23232A]">
          {/* Especificaciones accordion */}
          <div>
            <button
              type="button"
              onClick={() => setShowSpecs((prev) => !prev)}
              aria-expanded={showSpecs}
              className="w-full py-4 flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7] cursor-pointer hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors text-left"
            >
              <span className="flex items-center gap-2.5">
                <span>Especificaciones</span>
                {currentSizeSpec && (
                  <span className="text-xs font-normal text-[#8E939C] dark:text-[#71717A] tracking-wider">
                    {currentSizeSpec.netWt}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  showSpecs ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showSpecs && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`grid grid-cols-2 ${
                      product.specs.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'
                    } gap-3 pb-5`}
                  >
                    {product.specs.map((spec, idx) => {
                      const isServingsSpec =
                        spec.label === 'SERVINGS' ||
                        spec.label.includes('SERV') ||
                        spec.sublabel?.includes('PRESENTACIONES');
                      const displayValue =
                        isServingsSpec && currentSizeSpec
                          ? currentSizeSpec.servings.toString()
                          : spec.value;
                      const displaySublabel =
                        isServingsSpec && currentSizeSpec ? currentSizeSpec.netWt : spec.sublabel;

                      return (
                        <div
                          key={idx}
                          className="liquid-glass-surface rounded-2xl p-4 flex flex-col justify-between gap-1.5"
                        >
                          <span className="text-xs font-medium tracking-[0.08em] uppercase text-[#8E939C] dark:text-[#71717A]">
                            {spec.label}
                          </span>
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                              {displayValue}
                            </div>
                            {displaySublabel && (
                              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{displaySublabel}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Beneficios clave accordion */}
          <div>
            <button
              type="button"
              onClick={() => setShowBenefits((prev) => !prev)}
              aria-expanded={showBenefits}
              className="w-full py-4 flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7] cursor-pointer hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <span>Beneficios clave</span>
                <span className="text-xs font-normal text-[#8E939C] dark:text-[#71717A] tabular-nums">
                  ({product.benefits.length})
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  showBenefits ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showBenefits && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-[#EFEFEF] dark:divide-[#1F1F25] pb-3">
                    {product.benefits.map((benefit, index) => (
                      <div key={benefit.id} className="py-3.5 flex gap-4">
                        <span className="text-xs font-semibold text-[#B5B9C0] dark:text-[#52525B] tabular-nums shrink-0">
                          0{index + 1}
                        </span>
                        <div className="space-y-1">
                          <h3 className="text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-wide">
                            {benefit.title}
                          </h3>
                          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Modo de empleo accordion */}
          <div>
            <button
              type="button"
              onClick={() => setShowUsage((prev) => !prev)}
              aria-expanded={showUsage}
              className="w-full py-4 flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7] cursor-pointer hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors text-left"
            >
              <span>Modo de empleo</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  showUsage ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showUsage && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-5">
                    <div className="liquid-glass-surface rounded-2xl p-4 space-y-3 text-xs">
                      <p className="text-xs text-[#525866] dark:text-[#A1A1AA] leading-relaxed">
                        {product.usage.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-[#E5E7EB] dark:border-[#26262E]">
                        <div className="flex items-center gap-2 text-xs text-[#111111] dark:text-[#F5F5F7] font-medium">
                          <Droplets className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                          <span>{product.usage.liquid}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#111111] dark:text-[#F5F5F7] font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#111111] dark:text-[#F5F5F7] shrink-0" />
                          <span>{product.usage.timing}</span>
                        </div>
                      </div>

                      {product.usage.warning && (
                        <p className="text-xs text-[#8E939C] dark:text-[#71717A] leading-relaxed border-t border-[#E5E7EB] dark:border-[#26262E] pt-2.5">
                          {product.usage.warning}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {product.nutritionFacts && (
            <div>
              <button
                type="button"
                onClick={() => setShowNutrition(!showNutrition)}
                aria-expanded={showNutrition}
                className="w-full py-4 flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7] cursor-pointer hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors text-left"
              >
                <span>Tabla nutricional</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    showNutrition ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {showNutrition && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 text-xs space-y-2 text-[#525866] dark:text-[#9CA3AF]">
                      <div className="flex justify-between font-semibold text-[#111111] dark:text-[#F5F5F7]">
                        <span>Porción sugerida</span>
                        <span>{product.nutritionFacts.servingSize}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Calorías</span>
                        <span className="font-semibold text-[#111111] dark:text-[#F5F5F7]">
                          {product.nutritionFacts.calories}
                        </span>
                      </div>
                      {product.nutritionFacts.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{item.name}</span>
                          <span className="font-semibold text-[#111111] dark:text-[#F5F5F7]">
                            {item.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={() => setShowShipping(!showShipping)}
              aria-expanded={showShipping}
              className="w-full py-4 flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7] cursor-pointer hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors text-left"
            >
              <span>Envíos y garantía</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  showShipping ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {showShipping && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 text-xs text-[#6B7280] dark:text-[#9CA3AF] space-y-1.5">
                    <p>Despacho inmediato dentro de las primeras 24 horas.</p>
                    <p>Número de seguimiento por email y WhatsApp.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
};
