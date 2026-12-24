import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeTab: 'shop' | 'tickets' | 'athletes' | 'about' | 'rules';
  setActiveTab: (tab: 'shop' | 'tickets' | 'athletes' | 'about' | 'rules') => void;
  selectedProductId: string | null;
  onSelectProduct: (id: string | null) => void;
  products: Product[];
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'Todos los productos' },
  { id: 'combos', label: 'Promos y combos' },
  { id: 'creatinas', label: 'Creatinas' },
  { id: 'proteinas', label: 'Proteínas isoladas' },
  { id: 'preentreno', label: 'Preentreno y accesorios' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'salsas', label: 'Salsas gourmet' },
  { id: 'bienestar', label: 'Salud y bienestar' },
  { id: 'quemadores', label: 'Quemadores' },
  { id: 'diureticos', label: 'Diuréticos' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedProductId,
  onSelectProduct,
  products,
  cartCount,
  onOpenCart,
  onOpenSearch,
  selectedCategory = 'all',
  onSelectCategory,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'Productos';

  return (
    <>
      {/* Minimal Editorial Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-transparent">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Left: Minimal Brand Monogram (opens matte-black drawer) */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              className="group flex items-center gap-1 text-[#111111] hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap shrink-0 py-1.5"
            >
              <span className="font-display text-2xl md:text-[26px] font-extrabold tracking-tighter leading-none">
                N<span className="text-[#111111]">+</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('shop');
                onSelectProduct(null);
              }}
              className="hidden sm:inline-flex text-[11px] font-semibold tracking-[0.22em] text-[#8E939C] hover:text-[#111111] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              NEOSUPP
            </button>
          </div>

          {/* Center: Quiet Context Label */}
          <div className="hidden md:flex items-center gap-6 text-[11px] font-medium tracking-[0.18em] uppercase text-[#8E939C]">
            <button
              type="button"
              onClick={() => {
                onSelectCategory?.('all');
                setActiveTab('shop');
                onSelectProduct(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'shop' && !selectedProductId && selectedCategory === 'all'
                  ? 'text-[#111111]'
                  : 'hover:text-[#111111]'
              }`}
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('athletes');
                onSelectProduct(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'athletes' ? 'text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              Promos
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('tickets');
                onSelectProduct(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'tickets' ? 'text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              Tickets
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('about');
                onSelectProduct(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'about' ? 'text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              About
            </button>
          </div>

          {/* Right: Clean Minimal Search + Cart */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="hidden lg:block">
              <PWAInstallButton />
            </div>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Buscar productos"
              className="p-2 text-[#111111] hover:text-[#3B82F6] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Abrir carrito"
              className="relative p-2 flex items-center gap-1.5 text-[#111111] hover:text-[#3B82F6] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#3B82F6] text-white text-[10px] font-semibold tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Solid Matte-Black Floating Slide-Out Drawer (#111111) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            {/* Crisp translucent backdrop (no expensive full-screen blur during slide) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/30"
            />

            {/* Floating matte-black panel matching reference */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[300px] sm:w-[340px] max-w-[88vw] h-full sm:h-[calc(100vh-48px)] sm:my-6 sm:ml-6 bg-[#111111] text-white flex flex-col justify-between p-8 sm:p-10 shadow-[0_30px_60px_rgba(0,0,0,0.28)] overflow-y-auto no-scrollbar will-change-transform"
            >
              {/* Top: Brand + Close */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('shop');
                    onSelectProduct(null);
                    setDrawerOpen(false);
                  }}
                  className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  NEOSUPP
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Cerrar menú"
                  className="p-2 -mr-2 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={2} />
                </button>
              </div>

              {/* Center: Spaced uppercase links */}
              <nav className="py-10 space-y-5 flex-1 flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('shop');
                    onSelectCategory?.('all');
                    onSelectProduct(null);
                    setDrawerOpen(false);
                  }}
                  className={`text-left text-[13px] tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                    activeTab === 'shop' && !selectedProductId && selectedCategory === 'all'
                      ? 'text-white font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  HOME
                </button>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowCategories(!showCategories)}
                    className="w-full flex items-center justify-between text-left text-[13px] tracking-[0.22em] uppercase text-white/65 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>PRODUCTS</span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showCategories ? 'rotate-90 text-white' : 'text-white/40'
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {showCategories && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden pl-3 space-y-2 border-l border-white/15"
                      >
                        {CATEGORIES.map((cat) => {
                          const isActive =
                            selectedCategory === cat.id &&
                            activeTab === 'shop' &&
                            !selectedProductId;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                onSelectCategory?.(cat.id);
                                setActiveTab('shop');
                                onSelectProduct(null);
                                setDrawerOpen(false);
                              }}
                              className={`block w-full text-left text-[11px] tracking-[0.14em] uppercase py-0.5 transition-colors cursor-pointer ${
                                isActive
                                  ? 'text-[#3B82F6] font-semibold'
                                  : 'text-white/50 hover:text-white'
                              }`}
                            >
                              {cat.label}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('athletes');
                    onSelectProduct(null);
                    setDrawerOpen(false);
                  }}
                  className={`text-left text-[13px] tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                    activeTab === 'athletes'
                      ? 'text-white font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  PROMOCIONES
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('tickets');
                    onSelectProduct(null);
                    setDrawerOpen(false);
                  }}
                  className={`text-left text-[13px] tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                    activeTab === 'tickets'
                      ? 'text-white font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  DELIVERY &amp; PASSES
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('about');
                    onSelectProduct(null);
                    setDrawerOpen(false);
                  }}
                  className={`text-left text-[13px] tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                    activeTab === 'about'
                      ? 'text-white font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  CONTACTS
                </button>

                {selectedCategory !== 'all' && (
                  <p className="pt-2 text-[10px] tracking-[0.16em] uppercase text-white/35">
                    Filtro activo: {activeCategoryLabel}
                  </p>
                )}
              </nav>

              {/* Bottom: Search + Cart + PWA */}
              <div className="space-y-4 pt-6 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenSearch();
                    }}
                    aria-label="Buscar"
                    className="inline-flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4" strokeWidth={1.8} />
                    <span>Buscar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenCart();
                    }}
                    className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                    <span className="tabular-nums">{cartCount}</span>
                  </button>
                </div>

                <div className="pt-1">
                  <PWAInstallButton />
                </div>

                <div className="text-[10px] tracking-[0.16em] uppercase text-white/30">
                  {products.length} productos disponibles
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
