import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, X, ChevronRight, Moon, Sun, User } from 'lucide-react';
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
  isDark: boolean;
  isSystemTheme?: boolean;
  onToggleTheme: () => void;
  onOpenAccount?: () => void;
  userPhotoURL?: string | null;
  userDisplayName?: string | null;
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
  isDark,
  isSystemTheme = false,
  onToggleTheme,
  onOpenAccount,
  userPhotoURL,
  userDisplayName,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const drawerTouchRef = React.useRef<{ startX: number; startY: number } | null>(null);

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
      {/* Minimal Editorial Liquid Glass Header */}
      <header className="sticky top-0 z-40 liquid-glass-bar border-b transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Left: Minimal Brand Monogram (opens matte-black drawer) */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              className="group flex items-center gap-1 text-[#111111] dark:text-[#F5F5F7] hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap shrink-0 py-1.5"
            >
              <span className="font-display text-2xl md:text-[26px] font-extrabold tracking-tighter leading-none">
                N<span className="text-[#111111] dark:text-[#F5F5F7]">+</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('shop');
                onSelectProduct(null);
              }}
              className="hidden sm:inline-flex text-[11px] font-semibold tracking-[0.22em] text-[#8E939C] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              NEOSUPP
            </button>
          </div>

          {/* Center: Quiet Context Label */}
          <div className="hidden md:flex items-center gap-6 text-[11px] font-medium tracking-[0.18em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
            <button
              type="button"
              onClick={() => {
                onSelectCategory?.('all');
                setActiveTab('shop');
                onSelectProduct(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'shop' && !selectedProductId && selectedCategory === 'all'
                  ? 'text-[#111111] dark:text-[#F5F5F7]'
                  : 'hover:text-[#111111] dark:hover:text-[#F5F5F7]'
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
                activeTab === 'athletes'
                  ? 'text-[#111111] dark:text-[#F5F5F7]'
                  : 'hover:text-[#111111] dark:hover:text-[#F5F5F7]'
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
                activeTab === 'tickets'
                  ? 'text-[#111111] dark:text-[#F5F5F7]'
                  : 'hover:text-[#111111] dark:hover:text-[#F5F5F7]'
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
                activeTab === 'about'
                  ? 'text-[#111111] dark:text-[#F5F5F7]'
                  : 'hover:text-[#111111] dark:hover:text-[#F5F5F7]'
              }`}
            >
              About
            </button>
          </div>

          {/* Right: Clean Minimal Theme Toggle + Search + Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="hidden lg:block">
              <PWAInstallButton />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={
                isSystemTheme
                  ? `Automático según sistema (${isDark ? 'oscuro' : 'claro'})`
                  : isDark
                  ? 'Modo oscuro (clic para claro)'
                  : 'Modo claro (clic para oscuro)'
              }
              className="p-2 text-[#111111] dark:text-[#F5F5F7] hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
              ) : (
                <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Buscar productos"
              className="p-2 text-[#111111] dark:text-[#F5F5F7] hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            {onOpenAccount && (
              <button
                type="button"
                onClick={onOpenAccount}
                aria-label={userDisplayName ? `Cuenta de ${userDisplayName}` : 'Abrir cuenta'}
                className="p-1.5 text-[#111111] dark:text-[#F5F5F7] hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                {userPhotoURL ? (
                  <img
                    src={userPhotoURL}
                    alt={userDisplayName || 'Cuenta'}
                    className="w-6 h-6 rounded-full object-cover border border-[#E5E7EB] dark:border-[#3F3F46]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Abrir carrito"
              className="relative p-2 flex items-center gap-1.5 text-[#111111] dark:text-[#F5F5F7] hover:text-[#3B82F6] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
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
              className="fixed inset-0 bg-black/30 dark:bg-black/60"
            />

            {/* Floating Liquid Glass matte-black panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onTouchStart={(e) => {
                if (e.touches.length !== 1) return;
                drawerTouchRef.current = {
                  startX: e.touches[0].clientX,
                  startY: e.touches[0].clientY,
                };
              }}
              onTouchEnd={(e) => {
                const start = drawerTouchRef.current;
                drawerTouchRef.current = null;
                if (!start || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - start.startX;
                const dy = e.changedTouches[0].clientY - start.startY;
                if (dx < -65 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                  setDrawerOpen(false);
                }
              }}
              className="relative z-10 w-[300px] sm:w-[340px] max-w-[88vw] h-full sm:h-[calc(100vh-48px)] sm:my-6 sm:ml-6 sm:rounded-[28px] liquid-glass-dark-panel text-white flex flex-col justify-between p-8 sm:p-10 overflow-y-auto no-scrollbar will-change-transform"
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

              {/* Bottom: Theme + Search + Cart + PWA */}
              <div className="space-y-4 pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="w-full flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-3">
                    {isDark ? (
                      <Sun className="w-4 h-4 text-[#60A5FA]" strokeWidth={1.8} />
                    ) : (
                      <Moon className="w-4 h-4" strokeWidth={1.8} />
                    )}
                    <span>
                      {isDark ? 'Modo oscuro' : 'Modo claro'}
                      {isSystemTheme ? ' · Sistema' : ''}
                    </span>
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                      isDark ? 'bg-[#3B82F6]' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                        isDark ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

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

                {onOpenAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenAccount();
                    }}
                    className="w-full flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    <User className="w-4 h-4" strokeWidth={1.8} />
                    <span>{userDisplayName ? 'Mi cuenta' : 'Iniciar sesión'}</span>
                  </button>
                )}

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
