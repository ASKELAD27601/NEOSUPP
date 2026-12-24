import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  LayoutGrid,
  Layers,
  X,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import TextAnimation from './TextAnimation';
import ExpandableBentoGrid, { BentoItem } from './ExpandableBentoGrid';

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
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'bento'>('grid');
  const [heroIndex, setHeroIndex] = useState<number>(0);
  const [diagonalMode, setDiagonalMode] = useState<boolean>(false);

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

  const safeIndex =
    filteredProducts.length > 0 ? heroIndex % filteredProducts.length : 0;
  const spotlightProduct = filteredProducts[safeIndex];

  const getSliceProducts = () => {
    if (filteredProducts.length === 0) return [];
    if (filteredProducts.length === 1) return [filteredProducts[0]];
    if (filteredProducts.length === 2) {
      return [filteredProducts[(safeIndex + 1) % 2], filteredProducts[safeIndex]];
    }
    const len = filteredProducts.length;
    return [
      filteredProducts[(safeIndex + len - 2) % len],
      filteredProducts[(safeIndex + len - 1) % len],
      filteredProducts[safeIndex],
    ];
  };

  const sliceProducts = getSliceProducts();
  const watermarkText = CATEGORY_WATERMARK[selectedCategory] || 'NEW';

  const formatPrice = (p: Product) =>
    p.currency === 'Bs.' ? `${p.price} ${p.currency}` : `${p.currency}${p.price.toFixed(2)}`;

  const bentoItems: BentoItem[] = filteredProducts.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: p.subtitle,
    description: `${p.specs[0]?.label || 'Dosis'}: ${p.specs[0]?.value || ''} · ${p.brand || 'NEOSUPP'}`,
    image: p.image,
    actionText: 'More',
    onAction: () => onSelectProduct(p.id),
    content: (
      <div className="space-y-4 text-xs text-[#111111]">
        <div className="flex items-center justify-between bg-[#F8F9FA] p-4 rounded-2xl border border-[#ECEEEF]">
          <div>
            <span className="text-[10px] text-[#8E939C] uppercase tracking-[0.14em] block">
              Precio oficial
            </span>
            <span className="text-xl font-bold text-[#111111] leading-none mt-1 block tabular-nums">
              {formatPrice(p)}
            </span>
          </div>
          {p.badge && (
            <span className="bg-[#111111] text-white font-semibold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
              {p.badge}
            </span>
          )}
        </div>

        <p className="text-[#525866] leading-relaxed text-[13px]">{p.description}</p>

        <div className="grid grid-cols-2 gap-2.5">
          {p.specs.slice(0, 4).map((spec, sIdx) => (
            <div key={sIdx} className="bg-[#F8F9FA] border border-[#ECEEEF] p-3 rounded-xl">
              <span className="text-[10px] text-[#8E939C] uppercase tracking-wider block truncate">
                {spec.label}
              </span>
              <span className="text-[#111111] font-bold block truncate mt-0.5">{spec.value}</span>
            </div>
          ))}
        </div>

        {p.flavors && p.flavors.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {p.flavors.map((fl, fIdx) => (
              <span
                key={fIdx}
                className="text-[11px] bg-white px-2.5 py-1 border border-[#E5E7EB] text-[#4B5563] rounded-full"
              >
                {fl}
              </span>
            ))}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 border-t border-[#F0F1F3]">
          <button
            disabled={p.soldOut}
            onClick={() => {
              if (p.soldOut) return;
              onAddToCart(
                p,
                p.flavors?.[0] || 'UNFLAVORED',
                p.sizes?.[0] || 'STANDARD',
                1
              );
            }}
            className={`flex-1 font-semibold text-xs py-3 px-5 flex items-center justify-center gap-2 rounded-full ${
              p.soldOut
                ? 'bg-[#E5E7EB] text-[#6B7280] cursor-not-allowed uppercase tracking-wider'
                : 'editorial-blue-pill cursor-pointer'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{p.soldOut ? 'Sold Out' : 'Add to cart'}</span>
          </button>
          <button
            onClick={() => onSelectProduct(p.id)}
            className="px-5 py-3 rounded-full border border-[#D4D7DD] text-[#111111] font-semibold text-xs hover:border-[#111111] transition-colors cursor-pointer"
          >
            Ver ficha
          </button>
        </div>
      </div>
    ),
  }));

  return (
    <div className="w-full bg-white text-[#111111]">
      {/* ================================================================
          EDITORIAL HERO SPOTLIGHT / DIAGONAL SPLIT COMPARISON STAGE
          (Matches reference screens with giant vertical wordmark)
         ================================================================ */}
      {spotlightProduct && (
        <section className="relative w-full overflow-hidden bg-white border-b border-[#F2F3F5]">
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
                  onClick={() =>
                    setHeroIndex((prev) =>
                      (prev - 1 + filteredProducts.length) % filteredProducts.length
                    )
                  }
                  className="hidden sm:flex absolute left-4 md:left-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center text-[#9CA3AF] hover:text-[#111111] hover:bg-[#F3F4F6] transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  aria-label="Siguiente producto"
                  onClick={() =>
                    setHeroIndex((prev) => (prev + 1) % filteredProducts.length)
                  }
                  className="hidden sm:flex absolute right-4 md:right-7 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center text-[#9CA3AF] hover:text-[#111111] hover:bg-[#F3F4F6] transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
                </button>
              </>
            )}

            {/* Main Showcase Content */}
            <div className="relative z-10 flex-1 flex items-center justify-center w-full my-4">
              <AnimatePresence mode="wait">
                {!diagonalMode ? (
                  /* ---------- SINGLE SPOTLIGHT HERO ---------- */
                  <motion.div
                    key={`spotlight-${spotlightProduct.id}`}
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full flex flex-col items-center md:items-end md:pr-[10%] lg:pr-[14%]"
                  >
                    <div
                      onClick={() => onSelectProduct(spotlightProduct.id)}
                      className="relative flex flex-col items-center cursor-pointer group"
                    >
                      <div className="relative w-[260px] h-[290px] sm:w-[330px] sm:h-[360px] md:w-[390px] md:h-[420px] flex items-center justify-center">
                        {spotlightProduct.soldOut && (
                          <span className="absolute top-4 right-4 z-20 bg-[#111111] text-white text-[11px] font-bold tracking-[0.2em] uppercase px-4 py-1.5 rounded-full">
                            SOLD OUT
                          </span>
                        )}
                        <img
                          src={spotlightProduct.image}
                          alt={spotlightProduct.name}
                          className={`max-h-full max-w-full object-contain editorial-tub-shadow transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.03] ${
                            spotlightProduct.soldOut ? 'grayscale opacity-65' : ''
                          }`}
                        />
                      </div>

                      {/* Subtle floor contact shadow */}
                      <div className="w-48 sm:w-64 h-6 rounded-full editorial-floor-oval -mt-4 mb-2" />

                      {/* Brand + Name + Blue Pill "More" button */}
                      <div className="w-full max-w-[380px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 px-1">
                        <div className="text-center sm:text-left">
                          <span className="text-[11px] font-bold tracking-[0.18em] text-[#111111] uppercase block">
                            {spotlightProduct.brand || 'NEOSUPP'}
                          </span>
                          <h1 className="text-sm sm:text-[15px] font-semibold text-[#111111] uppercase tracking-wide mt-0.5 leading-snug">
                            <TextAnimation key={spotlightProduct.id} divideBy="word" delay={0.05}>
                              {spotlightProduct.name}
                            </TextAnimation>
                          </h1>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(spotlightProduct.id);
                          }}
                          className="editorial-blue-pill px-8 py-2.5 text-xs font-semibold tracking-wide cursor-pointer self-center sm:self-auto shrink-0"
                        >
                          More
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* ---------- DIAGONAL SPLIT COMPARISON CAROUSEL ---------- */
                  <motion.div
                    key={`diagonal-${safeIndex}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full grid grid-cols-1 md:grid-cols-3 gap-0 items-stretch min-h-[420px] md:min-h-[460px] md:pl-[12%]"
                  >
                    {sliceProducts.map((prod, idx) => {
                      const isFeatured = idx === sliceProducts.length - 1;
                      const clipClass =
                        sliceProducts.length === 3
                          ? idx === 0
                            ? 'md:diagonal-slice-left'
                            : idx === 1
                            ? 'md:diagonal-slice-mid md:-ml-12'
                            : 'md:diagonal-slice-right md:-ml-12'
                          : sliceProducts.length === 2
                          ? idx === 0
                            ? 'md:diagonal-slice-left'
                            : 'md:diagonal-slice-right md:-ml-8'
                          : '';

                      return (
                        <div
                          key={`${prod.id}-${idx}`}
                          onClick={() => onSelectProduct(prod.id)}
                          className={`relative flex flex-col justify-between items-center py-8 px-6 cursor-pointer group transition-colors duration-300 border-b md:border-b-0 border-[#F0F1F3] ${clipClass} ${
                            isFeatured
                              ? 'bg-white z-20'
                              : 'bg-[#FAFAFB] hover:bg-white z-10'
                          }`}
                        >
                          {/* Subtle diagonal crisp hairline separator */}
                          {idx > 0 && (
                            <div
                              aria-hidden="true"
                              className="hidden md:block absolute inset-y-0 left-0 w-px bg-[#E5E7EB] rotate-[14deg] origin-center pointer-events-none"
                            />
                          )}

                          <div className="flex-1 flex items-center justify-center w-full py-2">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className={`object-contain transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isFeatured
                                  ? 'h-56 sm:h-64 md:h-72 editorial-tub-shadow group-hover:scale-105'
                                  : 'h-48 sm:h-52 md:h-60 opacity-85 grayscale-[18%] group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105 editorial-tub-shadow'
                              }`}
                            />
                          </div>

                          <div className="w-full max-w-[260px] flex items-center justify-between gap-3 pt-4">
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#111111] block truncate">
                                {prod.brand || 'NEOSUPP'}
                              </span>
                              <span className="text-xs font-medium text-[#525866] uppercase truncate block">
                                {prod.name}
                              </span>
                            </div>

                            {isFeatured && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectProduct(prod.id);
                                }}
                                className="editorial-blue-pill px-6 py-2 text-xs font-semibold cursor-pointer shrink-0"
                              >
                                More
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Stage Bar: Circular Toggle (Spotlight ↔ Diagonal Split) + Counter */}
            <div className="relative z-20 flex items-center justify-between pt-4">
              <div className="w-16 hidden sm:block" />

              <button
                type="button"
                onClick={() => setDiagonalMode((prev) => !prev)}
                aria-label={diagonalMode ? 'Vista destacada' : 'Vista diagonal comparativa'}
                title={diagonalMode ? 'Cerrar comparación' : 'Ver división diagonal'}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                  diagonalMode
                    ? 'bg-[#D4D7DD] text-[#111111] hover:bg-[#111111] hover:text-white'
                    : 'border border-[#D4D7DD] text-[#9CA3AF] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {diagonalMode ? (
                  <X className="w-4 h-4" strokeWidth={2} />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full border border-current" />
                )}
              </button>

              <div className="text-xs text-[#9CA3AF] font-medium tabular-nums tracking-[0.12em] w-16 text-right">
                {safeIndex + 1} / {filteredProducts.length}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          FULL EDITORIAL CATALOG SECTION
         ================================================================ */}
      <div className="w-full max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-12">
        {/* Clean inline brand filters + view toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#EFEFEF] pb-6">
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
                      ? 'text-[#111111] font-bold border-[#111111]'
                      : 'text-[#8E939C] font-medium border-transparent hover:text-[#111111]'
                  }`}
                >
                  {brand.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <span className="text-xs text-[#8E939C] tabular-nums">
              {filteredProducts.length} productos
            </span>

            <div className="inline-flex items-center gap-1 bg-[#F3F4F6] p-1 rounded-full">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#111111] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('bento')}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'bento'
                    ? 'bg-white text-[#111111] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Bento</span>
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'bento' ? (
          <div className="py-2">
            <ExpandableBentoGrid items={bentoItems} />
          </div>
        ) : (
          /* Minimal Editorial Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
            {filteredProducts.map((product, idx) => {
              const isHovered = hoveredCard === product.id;
              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(idx * 0.03, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setHoveredCard(product.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="group flex flex-col justify-between bg-white"
                >
                  {/* Image Stage */}
                  <div
                    onClick={() => onSelectProduct(product.id)}
                    className="relative aspect-[4/4.3] bg-[#F8F9FA] rounded-[24px] flex items-center justify-center p-8 overflow-hidden cursor-pointer transition-colors duration-300 group-hover:bg-[#F1F3F5]"
                  >
                    {/* Subtle index number */}
                    <span className="absolute top-4 left-5 text-[10px] font-medium text-[#B5B9C0] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Sold Out badge overlay OR Floating matte-black + quick add button */}
                    {product.soldOut ? (
                      <span className="absolute top-4 right-4 z-10 bg-[#111111] text-white text-[10px] font-bold tracking-[0.16em] uppercase px-3 py-1 rounded-full">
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
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8E939C]">
                        <span>{product.brand || product.series}</span>
                        {product.badge && (
                          <span className={product.soldOut ? 'text-[#DC2626] font-bold' : 'text-[#111111]'}>
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#111111] uppercase leading-tight tracking-tight group-hover:text-[#3B82F6] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#8E939C] line-clamp-1">
                        {product.subtitle}
                      </p>
                    </div>

                    {/* Sizes inline preview + Price + Blue Pill More */}
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[#111111] tabular-nums">
                          {formatPrice(product)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-[#B5B9C0] line-through tabular-nums">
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
        )}
      </div>
    </div>
  );
};
