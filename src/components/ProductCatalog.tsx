import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { motion } from 'motion/react';
import TextAnimation from './TextAnimation';

interface ProductCatalogProps {
  selectedCategory?: string;
  products: Product[];
  onSelectProduct: (id: string) => void;
  onAddToCart: (product: Product, flavor: string, size: string, quantity: number) => void;
}

const CATEGORY_WATERMARK: Record<string, string> = {
  all: 'NEW',
  creatinas: 'CREATINE',
  proteinas: 'PROTEIN',
  preentreno: 'PREWORK',
  combos: 'COMBOS',
  snacks: 'SNACKS',
  salsas: 'SAUCES',
  bienestar: 'WELLNESS',
  quemadores: 'BURN',
  diureticos: 'PURE',
};

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  selectedCategory = 'all',
  products,
  onSelectProduct,
  onAddToCart,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<string>('DRAGON PHARMA');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [heroIndex, setHeroIndex] = useState<number>(0);

  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'creatinas' && !['creatine', 'creatine-flavored'].includes(p.category)) return false;
      if (selectedCategory === 'proteinas' && !['isolate', 'protein', 'blend'].includes(p.category)) return false;
      if (selectedCategory === 'preentreno' && !['pre-workout', 'accessories'].includes(p.category)) return false;
      if (selectedCategory === 'combos' && p.category !== 'combo') return false;
      if (selectedCategory === 'snacks' && p.category !== 'snacks') return false;
      if (selectedCategory === 'salsas' && p.category !== 'sauces') return false;
      if (selectedCategory === 'bienestar' && p.category !== 'wellness') return false;
      if (selectedCategory === 'quemadores' && p.category !== 'burners') return false;
      if (selectedCategory === 'diureticos' && p.category !== 'diuretics') return false;
    }
    if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    setHeroIndex(0);
  }, [selectedCategory, selectedBrand]);

  const handleStep = (delta: number) => {
    if (filteredProducts.length === 0) return;
    const nextIdx = (heroIndex + delta + filteredProducts.length) % filteredProducts.length;
    setHeroIndex(nextIdx);
  };

  const safeIndex =
    filteredProducts.length > 0 ? heroIndex % filteredProducts.length : 0;
  const spotlightProduct = filteredProducts[safeIndex];
  const watermarkText = CATEGORY_WATERMARK[selectedCategory] || 'NEW';

  const formatPrice = (p: Product) =>
    p.currency === 'Bs.' ? `${p.price} ${p.currency}` : `${p.currency}${p.price.toFixed(2)}`;

  return (
    <div className="w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] transition-colors duration-200">
      {/* ================================================================
          EDITORIAL HERO SPOTLIGHT STAGE
          (Matches reference screens with giant vertical wordmark)
         ================================================================ */}
      {spotlightProduct && (
        <section className="relative w-full overflow-hidden bg-white dark:bg-[#0B0B0D] border-b border-[#F2F3F5] dark:border-[#1E1E24]">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 relative min-h-[540px] md:min-h-[650px] flex flex-col justify-between py-8 md:py-12">
            {/* Giant vertical rotated gray background wordmark */}
            <div
              aria-hidden="true"
              className="editorial-vertical-word absolute left-4 sm:left-14 md:left-[18%] top-1/2 -translate-y-1/2 text-[96px] sm:text-[148px] md:text-[190px] z-0 opacity-95"
            >
              {watermarkText}
            </div>

            {/* Subtle left/right chevron navigation */}
            {filteredProducts.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Anterior producto"
                  onClick={() => handleStep(-1)}
                  className="hidden sm:flex absolute left-4 md:left-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E24] transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  aria-label="Siguiente producto"
                  onClick={() => handleStep(1)}
                  className="hidden sm:flex absolute right-4 md:right-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E24] transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
                </button>
              </>
            )}

            {/* Main Showcase Content */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full my-4">
              {/* ---------- ARROW-ONLY SINGLE-PRODUCT STAGE ---------- */}
              <motion.div
                key={`spotlight-carousel-${selectedCategory}-${selectedBrand}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                    <div className="relative overflow-hidden w-full">
                      <div
                        style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
                        className="flex items-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                      >
                        {filteredProducts.map((prod, idx) => {
                          const isActive = idx === safeIndex;
                          return (
                            <div
                              key={prod.id}
                              className="w-full shrink-0 flex flex-col items-center md:items-end md:pr-[10%] lg:pr-[14%] px-2"
                            >
                              <div
                                onClick={() => onSelectProduct(prod.id)}
                                className="relative flex flex-col items-center cursor-pointer group"
                              >
                                <div className="relative w-[260px] h-[290px] sm:w-[330px] sm:h-[360px] md:w-[390px] md:h-[420px] flex items-center justify-center">
                                  <div
                                    aria-hidden="true"
                                    className="editorial-stage-glow pointer-events-none absolute inset-4 rounded-full"
                                  />
                                  {prod.soldOut && (
                                    <span className="absolute top-4 right-4 z-20 bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-[11px] font-bold tracking-[0.2em] uppercase px-4 py-1.5 rounded-full">
                                      SOLD OUT
                                    </span>
                                  )}
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    draggable={false}
                                    className={`relative z-10 max-h-full max-w-full object-contain editorial-tub-shadow transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.03] ${
                                      prod.soldOut ? 'grayscale opacity-65' : ''
                                    }`}
                                  />
                                </div>

                                {/* Subtle floor contact shadow */}
                                <div className="w-48 sm:w-64 h-6 rounded-full editorial-floor-oval -mt-4 mb-2" />

                                {/* Brand + Name + Blue Pill "More" button */}
                                <div className="w-full max-w-[380px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 px-1">
                                  <div className="text-center sm:text-left">
                                    <span className="text-[11px] font-bold tracking-[0.18em] text-[#111111] dark:text-[#F5F5F7] uppercase block">
                                      {prod.brand || 'NEOSUPP'}
                                    </span>
                                    {isActive ? (
                                      <h1 className="text-sm sm:text-[15px] font-semibold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-wide mt-0.5 leading-snug">
                                        <TextAnimation key={prod.id} divideBy="word" delay={0.05}>
                                          {prod.name}
                                        </TextAnimation>
                                      </h1>
                                    ) : (
                                      <span className="text-sm sm:text-[15px] font-semibold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-wide mt-0.5 leading-snug block">
                                        {prod.name}
                                      </span>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectProduct(prod.id);
                                    }}
                                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-full px-8 py-2.5 text-xs font-semibold tracking-wide transition-[background-color,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer self-center sm:self-auto shrink-0"
                                  >
                                    More
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Arrow Navigation Buttons */}
                    {filteredProducts.length > 1 && (
                      <div className="mt-7 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleStep(-1)}
                          aria-label="Anterior producto"
                          className="w-9 h-9 rounded-full bg-[#F8F9FA] dark:bg-[#17171C] border border-[#ECEEEF] dark:border-[#2A2A32] flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] hover:border-[#D1D5DB] dark:hover:border-[#4B5563] transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStep(1)}
                          aria-label="Siguiente producto"
                          className="w-9 h-9 rounded-full bg-[#F8F9FA] dark:bg-[#17171C] border border-[#ECEEEF] dark:border-[#2A2A32] flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] hover:border-[#D1D5DB] dark:hover:border-[#4B5563] transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                      </div>
                    )}
                  </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          FULL EDITORIAL CATALOG SECTION
         ================================================================ */}
      <div className="w-full max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-12">
        {/* Clean inline brand filters + view toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#EFEFEF] dark:border-[#232329] pb-6">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'Todas' },
              { id: 'DRAGON PHARMA', label: 'Dragon Pharma' },
              { id: 'MYPROTEIN', label: 'Myprotein' },
            ].map((brand) => {
              const isActive = selectedBrand === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => setSelectedBrand(brand.id)}
                  className={`text-xs sm:text-[13px] tracking-[0.14em] uppercase whitespace-nowrap shrink-0 pb-1.5 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#111111] dark:text-[#F5F5F7] font-bold border-[#111111] dark:border-[#F5F5F7]'
                      : 'text-[#8E939C] dark:text-[#71717A] font-medium border-transparent hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {brand.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF] tabular-nums">
              {filteredProducts.length} productos
            </span>
          </div>
        </div>

        {/* Minimal Editorial Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
            {filteredProducts.map((product, idx) => {
              const isHovered = hoveredCard === product.id;
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(idx * 0.015, 0.12),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setHoveredCard(product.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="group flex flex-col justify-between bg-transparent"
                >
                  {/* Image Stage */}
                  <div
                    onClick={() => onSelectProduct(product.id)}
                    className="relative aspect-[4/4.3] bg-transparent dark:bg-[#141418] rounded-[24px] flex items-center justify-center p-8 overflow-hidden cursor-pointer transition-colors duration-300 dark:group-hover:bg-[#1A1A20]"
                  >
                    {/* Subtle index number */}
                    <span className="absolute top-4 left-5 text-[10px] font-medium text-[#B5B9C0] dark:text-[#52525B] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Sold Out badge overlay OR Floating matte-black + quick add button */}
                    {product.soldOut ? (
                      <span className="absolute top-4 right-4 z-10 bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-[10px] font-bold tracking-[0.16em] uppercase px-3 py-1 rounded-full">
                        SOLD OUT
                      </span>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Añadir rápido ${product.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(
                            product,
                            product.flavors?.[0] || 'UNFLAVORED',
                            product.sizes?.[0] || 'STANDARD',
                            1
                          );
                        }}
                        className={`absolute top-4 right-4 z-10 w-9 h-9 editorial-black-fab flex items-center justify-center cursor-pointer transition-opacity duration-200 ${
                          isHovered ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
                        }`}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.2} />
                      </button>
                    )}

                    <img
                      src={product.image}
                      alt={product.name}
                      className={`max-h-56 w-auto object-contain editorial-tub-shadow transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:-translate-y-1 ${
                        product.soldOut ? 'grayscale opacity-55' : ''
                      }`}
                    />
                  </div>

                  {/* Minimal Card Meta */}
                  <div className="pt-5 flex flex-col flex-1 justify-between gap-4">
                    <div
                      onClick={() => onSelectProduct(product.id)}
                      className="cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                        <span>{product.brand || product.series}</span>
                        {product.badge && (
                          <span className={product.soldOut ? 'text-[#DC2626] dark:text-[#F87171] font-bold' : 'text-[#111111] dark:text-[#F5F5F7]'}>
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-tight tracking-tight group-hover:text-[#3B82F6] dark:group-hover:text-[#60A5FA] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF] line-clamp-1">
                        {product.subtitle}
                      </p>
                    </div>

                    {/* Sizes inline preview + Price + Blue Pill More */}
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                          {formatPrice(product)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-[#B5B9C0] dark:text-[#52525B] line-through tabular-nums">
                            {product.originalPrice}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="editorial-blue-pill px-5 py-2 text-[11px] font-semibold tracking-wide cursor-pointer shrink-0"
                      >
                        More
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
        </div>
      </div>
    </div>
  );
};
