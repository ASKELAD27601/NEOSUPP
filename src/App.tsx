import React, { useState, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, CLASS_TICKETS } from './data/products';
import { Product, CartItem, ClassTicket } from './types';
import { Navbar } from './components/Navbar';
import { ProductDetailView } from './components/ProductDetailView';
import { ProductCatalog } from './components/ProductCatalog';
import { ClassTicketsSection } from './components/ClassTicketsSection';
import { PromotionsSection } from './components/PromotionsSection';
import { AboutSection } from './components/AboutSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal } from './components/SearchModal';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { SwipeBackLayer } from './components/SwipeBackLayer';

type ActiveTab = 'shop' | 'tickets' | 'athletes' | 'about' | 'rules';

interface NavSnapshot {
  activeTab: ActiveTab;
  selectedProductId: string | null;
  selectedCategory: string;
}

export default function App() {
  // Navigation & Product Selection
  const [activeTab, setActiveTab] = useState<ActiveTab>('shop');
  // Default to the first product (combo-essentials) to immediately show the product detail screen, with easy toggle to full catalog
  const [selectedProductId, setSelectedProductId] = useState<string | null>('combo-essentials');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const navStackRef = React.useRef<NavSnapshot[]>([]);
  const [historyDepth, setHistoryDepth] = useState<number>(0);

  // Cart & Modals State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [appliedDiscount, setAppliedDiscount] = useState<{type: 'percent' | 'fixed_per_item', value: number} | null>(null);
  const [activePromoCode, setActivePromoCode] = useState<string>('');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // Minimalist logo loading splash (1.8s)
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const handleSplashComplete = useCallback(() => setShowSplash(false), []);

  // Theme state: adapts to OS prefers-color-scheme by default, with manual override
  const [themeMode, setThemeMode] = useState<'system' | 'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('neosupp-theme-mode');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
      return 'system';
    } catch {
      return 'system';
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    setSystemPrefersDark(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);

  React.useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem('neosupp-theme-mode', themeMode);
    } catch {
      // ignore storage errors
    }
  }, [isDark, themeMode]);

  const handleToggleTheme = useCallback(() => {
    const nextIsDark = !isDark;
    setThemeMode(nextIsDark === systemPrefersDark ? 'system' : nextIsDark ? 'dark' : 'light');
  }, [isDark, systemPrefersDark]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cart operations
  const handleAddToCart = (product: Product, flavor: string, size: string, quantity: number) => {
    if (product.soldOut) {
      showToast(`${product.name} está agotado (SOLD OUT).`);
      return;
    }
    const itemPrice = product.sizePrices?.[size] ?? product.price;
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.flavor === flavor && item.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            product,
            flavor,
            size,
            quantity,
            price: itemPrice,
          },
        ];
      }
    });
    showToast(`✓ ${product.name} [${size}] añadido al carro (${itemPrice} ${product.currency}).`);
  };

  const handleBuyNow = (product: Product, flavor: string, size: string, quantity: number) => {
    if (product.soldOut) {
      showToast(`${product.name} está agotado (SOLD OUT).`);
      return;
    }
    handleAddToCart(product, flavor, size, quantity);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(index);
    } else {
      setCartItems((prev) => {
        const updated = [...prev];
        updated[index].quantity = quantity;
        return updated;
      });
    }
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
    showToast('Artículo eliminado del carro.');
  };

  const handleAddTicketToCart = (ticket: ClassTicket) => {
    // Wrap ticket into a cart compatible product format
    const ticketProduct: Product = {
      id: ticket.id,
      slug: ticket.id,
      name: `PASS: ${ticket.title}`,
      subtitle: `${ticket.classesCount} Sesiones SDC Dance & Strength`,
      series: 'SEASON TICKET',
      category: 'creatine',
      price: ticket.price,
      currency: ticket.currency,
      rating: 5.0,
      reviewsCount: 95,
      description: ticket.features.join('. '),
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDrLRsr4QutGFqegs07MEIpSh4Bb7pzNKmjPXxX0mRCwphTJ6_prMLX-Qjr-nq7Huwe1tm6IibEofGwwu2uQwl3GZg9qAHn7XYQoxDjnxCb_aq-k47SfB3s4Ck81SYka6459XPUP9KaMOv_Kw5bSci6jI-f96tqbp_0NZw96KQMoRdudzexLRIF9Rg4TX13WcM9Zoq8Zy-VmVbwLXH1FaCuHc2S5AqXXpydIQ759yqR4avzQU6s8e0',
      specs: [{ label: 'CLASES', value: `${ticket.classesCount}`, sublabel: 'SDC STUDIO' }],
      benefits: [],
      usage: { description: 'Presentar ticket digital en recepción.', liquid: 'N/A', timing: 'ACCESO ILIMITADO' },
    };

    handleAddToCart(ticketProduct, 'DIGITAL PASS', `${ticket.classesCount} CLASES`, 1);
    showToast(`✓ Ticket ${ticket.title} añadido al carro.`);
  };

  const handleInstantBuyTicket = (ticket: ClassTicket) => {
    handleAddTicketToCart(ticket);
    setIsCartOpen(true);
  };

  const handleProceedToCheckout = (discount: {type: 'percent' | 'fixed_per_item', value: number} | null, promo: string) => {
    setAppliedDiscount(discount);
    setActivePromoCode(promo);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleSelectProductByName = (productName: string) => {
    const found = PRODUCTS.find((p) => p.name.toLowerCase().includes(productName.toLowerCase()));
    if (found) {
      setSelectedProductId(found.id);
      setActiveTab('shop');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const currentSnapshotRef = React.useRef<NavSnapshot>({
    activeTab,
    selectedProductId,
    selectedCategory,
  });
  currentSnapshotRef.current = { activeTab, selectedProductId, selectedCategory };

  const applySnapshot = useCallback((snap: NavSnapshot) => {
    setActiveTab(snap.activeTab);
    setSelectedProductId(snap.selectedProductId);
    setSelectedCategory(snap.selectedCategory);
  }, []);

  const navigateTo = useCallback(
    (partial: Partial<NavSnapshot>) => {
      const prev = currentSnapshotRef.current;
      const next: NavSnapshot = {
        activeTab: partial.activeTab !== undefined ? partial.activeTab : prev.activeTab,
        selectedProductId:
          partial.selectedProductId !== undefined ? partial.selectedProductId : prev.selectedProductId,
        selectedCategory:
          partial.selectedCategory !== undefined ? partial.selectedCategory : prev.selectedCategory,
      };
      if (
        prev.activeTab === next.activeTab &&
        prev.selectedProductId === next.selectedProductId &&
        prev.selectedCategory === next.selectedCategory
      ) {
        return;
      }
      navStackRef.current.push(prev);
      setHistoryDepth(navStackRef.current.length);
      applySnapshot(next);
      try {
        window.history.pushState(
          { neosuppNav: next, neosuppDepth: navStackRef.current.length },
          ''
        );
      } catch {
        // ignore sandbox history errors
      }
    },
    [applySnapshot]
  );

  // Sync browser back / trackpad swipe-back (popstate) and Alt+ArrowLeft shortcut
  React.useEffect(() => {
    try {
      window.history.replaceState(
        { neosuppNav: currentSnapshotRef.current, neosuppDepth: 0 },
        ''
      );
    } catch {
      // ignore sandbox history errors
    }

    const handlePopState = () => {
      if (navStackRef.current.length > 0) {
        const previous = navStackRef.current.pop()!;
        setHistoryDepth(navStackRef.current.length);
        applySnapshot(previous);
        return;
      }
      // Fallback back to main catalog if returning from initial product/subview
      const curr = currentSnapshotRef.current;
      if (curr.selectedProductId !== null || curr.activeTab !== 'shop' || curr.selectedCategory !== 'all') {
        applySnapshot({ activeTab: 'shop', selectedProductId: null, selectedCategory: 'all' });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        if (navStackRef.current.length > 0) {
          window.history.back();
        } else {
          handlePopState();
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [applySnapshot]);

  const canGoBack =
    historyDepth > 0 ||
    selectedProductId !== null ||
    activeTab !== 'shop' ||
    selectedCategory !== 'all';

  const handleGoBack = useCallback(() => {
    if (navStackRef.current.length > 0) {
      try {
        window.history.back();
        return;
      } catch {
        const previous = navStackRef.current.pop()!;
        setHistoryDepth(navStackRef.current.length);
        applySnapshot(previous);
        return;
      }
    }
    if (selectedProductId !== null || activeTab !== 'shop' || selectedCategory !== 'all') {
      applySnapshot({ activeTab: 'shop', selectedProductId: null, selectedCategory: 'all' });
      if (window.scrollY > 250) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [activeTab, applySnapshot, selectedCategory, selectedProductId]);

  // Instant scroll-to-top whenever a product is selected so there is no scroll rolling
  React.useEffect(() => {
    if (selectedProductId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedProductId]);

  const selectedProduct = PRODUCTS.find((p) => p.id === selectedProductId);
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] flex flex-col justify-between selection:bg-[#3B82F6] selection:text-white transition-colors duration-200">
      {showSplash && <LoadingScreen onComplete={handleSplashComplete} />}
      {/* Toast Notification Alert with Liquid Glass & Spring Animation */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ type: 'spring', damping: 26, stiffness: 360 }}
            className="fixed bottom-20 right-6 z-50 liquid-glass-pill text-[#111111] dark:text-[#F5F5F7] text-xs font-medium px-5 py-3 rounded-full flex items-center gap-2.5"
          >
            <span className="w-2 h-2 bg-[#3B82F6] rounded-full shrink-0"></span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Obsidian Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => navigateTo({ activeTab: tab })}
        selectedProductId={selectedProductId}
        onSelectProduct={(id) => {
          navigateTo({ selectedProductId: id });
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          navigateTo({ selectedCategory: cat, selectedProductId: null, activeTab: 'shop' });
          if (window.scrollY > 250) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        products={PRODUCTS}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        isDark={isDark}
        isSystemTheme={themeMode === 'system'}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Viewport Routing with Gestural Swipe-Back & Fast GPU Transitions */}
      <SwipeBackLayer
        canGoBack={canGoBack}
        isBlocked={isCartOpen || isCheckoutOpen || isSearchOpen}
        onGoBack={handleGoBack}
      >
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {/* PRODUCT DETAIL VIEW */}
            {activeTab === 'shop' && selectedProduct && (
              <motion.div
                key={`product-detail-${selectedProduct.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <div>
                  <ProductDetailView
                    product={selectedProduct}
                    allProducts={PRODUCTS}
                    onSelectProduct={(id) => {
                      navigateTo({ selectedProductId: id });
                      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                    }}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                  />

                  {/* Bottom Related Catalog Preview */}
                  <div className="border-t border-[#EFEFEF] dark:border-[#232329] bg-[#F8F9FA] dark:bg-[#111115] py-16 mt-12">
                    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10">
                        <div>
                          <span className="text-[11px] text-[#8E939C] dark:text-[#9CA3AF] uppercase tracking-[0.22em] block font-medium mb-1">
                            Completa tu stack
                          </span>
                          <h3 className="font-display text-2xl md:text-3xl text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight">
                            Otros suplementos
                          </h3>
                        </div>

                        <button
                          onClick={() => {
                            navigateTo({ selectedProductId: null });
                            if (window.scrollY > 250) {
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="text-xs text-[#111111] dark:text-[#F5F5F7] font-semibold tracking-[0.12em] uppercase border-b border-[#111111] dark:border-[#F5F5F7] pb-1 hover:text-[#3B82F6] dark:hover:text-[#60A5FA] hover:border-[#3B82F6] dark:hover:border-[#60A5FA] transition-colors cursor-pointer w-fit"
                        >
                          Ver catálogo completo
                        </button>
                      </div>

                      <ProductCatalog
                        products={PRODUCTS.filter((p) => p.id !== selectedProduct.id)}
                        onSelectProduct={(id) => {
                          navigateTo({ selectedProductId: id });
                          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                        }}
                        onAddToCart={handleAddToCart}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SHOP CATALOG GRID */}
            {activeTab === 'shop' && !selectedProduct && (
              <motion.div
                key={`catalog-${selectedCategory}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCatalog
                  products={PRODUCTS}
                  selectedCategory={selectedCategory}
                  onSelectProduct={(id) => {
                    navigateTo({ selectedProductId: id });
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  onAddToCart={handleAddToCart}
                />
              </motion.div>
            )}

            {/* CLASS TICKETS & GENERAL RULES TAB (SDC SCREEN) */}
            {(activeTab === 'tickets' || activeTab === 'rules') && (
              <motion.div
                key="tickets-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <ClassTicketsSection
                  onAddTicketToCart={handleAddTicketToCart}
                  onInstantBuyTicket={handleInstantBuyTicket}
                />
              </motion.div>
            )}

            {/* MONTHLY PROMOTIONS & DISCOUNTS TAB */}
            {activeTab === 'athletes' && (
              <motion.div
                key="promotions-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <PromotionsSection
                  products={PRODUCTS}
                  onSelectProduct={(id) => {
                    navigateTo({ selectedProductId: id, activeTab: 'shop' });
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  onAddToCart={handleAddToCart}
                />
              </motion.div>
            )}

            {/* ABOUT & MANIFESTO TAB */}
            {activeTab === 'about' && (
              <motion.div
                key="about-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <AboutSection
                  onGoToShop={() => {
                    navigateTo({ activeTab: 'shop', selectedProductId: null });
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </SwipeBackLayer>

      {/* Cart Slide-over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Checkout & Digital Order Ticket Generator */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        discountInfo={appliedDiscount}
        promoCode={activePromoCode}
        onClearCart={() => setCartItems([])}
      />

      {/* Instant Search Popup */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={PRODUCTS}
        tickets={CLASS_TICKETS}
        onSelectProduct={(id) => {
          navigateTo({ selectedProductId: id, activeTab: 'shop' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onSelectTicket={() => {
          navigateTo({ activeTab: 'tickets', selectedProductId: null });
        }}
      />

      {/* Footer */}
      <Footer
        onSelectCategory={() => {
          navigateTo({ activeTab: 'shop', selectedProductId: null });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenTickets={() => {
          navigateTo({ activeTab: 'tickets', selectedProductId: null });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAthletes={() => {
          navigateTo({ activeTab: 'athletes', selectedProductId: null });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAbout={() => {
          navigateTo({ activeTab: 'about', selectedProductId: null });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Consultoria Profesional Liquid Glass Floating CTA */}
      <a
        href="https://wa.me/59174409120?text=Hola%2C%20quisiera%20agendar%20una%20consulta%20con%20un%20profesional%20de%20NeoNutrition."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-20 right-5 z-30 flex items-center justify-center gap-2 liquid-glass-pill text-[#111111] dark:text-[#F5F5F7] px-4 py-2.5 rounded-full hover:bg-[#3B82F6] hover:text-white hover:border-[#3B82F6] transition-all duration-200 text-[11px] font-semibold tracking-[0.06em]"
      >
        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
        <span className="hidden sm:inline">Consulta</span>
      </a>
    </div>
  );
}
