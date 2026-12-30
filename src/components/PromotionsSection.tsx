import React, { useMemo, useState } from 'react';
import { DiscountInfo, Product } from '../types';
import { motion } from 'motion/react';
import { Check, Copy, Gift, Share2, ShieldCheck } from 'lucide-react';
import TextAnimation from './TextAnimation';
import { PromoShareModal, SharePromoData } from './PromoShareModal';
import { NutritionistSeal } from './NutritionistSeal';
import { computeTubDisplayStyle, getTubMetrics } from '../utils/promoVisuals';

interface PromotionsSectionProps {
  products: Product[];
  onSelectProduct: (id: string) => void;
  onAddToCart: (product: Product, flavor: string, size: string, quantity: number) => void;
  onAddPack?: (
    items: { product: Product; flavor: string; size: string }[],
    discount: DiscountInfo,
    promoCode: string,
    packTitle: string
  ) => void;
  onNotify?: (msg: string) => void;
}

interface PromoCodeOffer {
  code: string;
  discountLabel: string;
  title: string;
  description: string;
  minDetail: string;
}

interface PromoPackDef {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  productIds: string[];
  sizeOverrides?: (string | undefined)[];
  promoCode: string;
  discountBs: number;
  giftLabel?: string;
  featured?: boolean;
}

const MAX_DISCOUNT_BS = 30;

const PACK_PROMO_CODES: PromoCodeOffer[] = [
  {
    code: 'PACK30',
    discountLabel: '-30 Bs.',
    title: 'Bono máximo de pack',
    description: 'Descuento fijo de 30 Bs. al llevar 2 o más suplementos combinados en tu carrito.',
    minDetail: 'Packs de 2+ unidades',
  },
  {
    code: 'PACK25',
    discountLabel: '-25 Bs.',
    title: 'Pack energía y salud',
    description: 'Ahorra 25 Bs. directos en combos de recuperación, energía o resistencia.',
    minDetail: 'Packs de 2+ unidades',
  },
  {
    code: 'PACK20',
    discountLabel: '-20 Bs.',
    title: 'Pack inicio volumen',
    description: 'Descuento fijo de 20 Bs. ideal para tu primer combo de proteína y creatina.',
    minDetail: 'Packs de 2+ unidades',
  },
];

const CURATED_PACK_DEFS: PromoPackDef[] = [
  {
    id: 'pack-gymrat',
    kicker: 'Destacado · Pack Completo',
    title: 'Pack Gymrat',
    subtitle: 'Creatina 30 serv + Protein Phorm 2 lb + Preentreno Essential. Todo tu stack base con 2 accesorios de regalo.',
    productIds: ['creatine-monohydrate', 'protein-phorm', 'venom-essentials'],
    sizeOverrides: ['30 SERV', '2 LB', undefined],
    promoCode: 'PACK30',
    discountBs: 30,
    giftLabel: 'Incluye 2 accesorios de regalo y envío sin costo',
    featured: true,
  },
  {
    id: 'pack-fuerza',
    kicker: 'Stack 02 · Fuerza',
    title: 'Pack Fuerza & Potencia',
    subtitle: 'Creatina Monohydrate 60 serv + Venom Essential para entrenar al máximo cada sesión.',
    productIds: ['creatine-monohydrate', 'venom-essentials'],
    sizeOverrides: ['60 SERV', undefined],
    promoCode: 'PACK30',
    discountBs: 30,
  },
  {
    id: 'pack-definicion',
    kicker: 'Stack 02 · Definición',
    title: 'Pack Definición Limpia',
    subtitle: 'Proteína isolada 2 lb + L-Carnitine para sostener masa magra.',
    productIds: ['iso-phorm', 'dp-l-carnitine'],
    sizeOverrides: ['2 LB', undefined],
    promoCode: 'PACK30',
    discountBs: 30,
  },
  {
    id: 'pack-bombeo',
    kicker: 'Stack 03 · Energía',
    title: 'Pack Bombeo Total',
    subtitle: 'Venom Fully Loaded + Mr Veinz para enfoque y vascularidad.',
    productIds: ['venom-preworkout', 'mr-veinz'],
    promoCode: 'PACK30',
    discountBs: 30,
  },
  {
    id: 'pack-recuperacion',
    kicker: 'Stack 04 · Salud',
    title: 'Pack Recuperación & Salud',
    subtitle: 'Whey Phorm 2 lb + Multi RX para recuperación integral diaria.',
    productIds: ['whey-phorm', 'hf-multi-rx'],
    sizeOverrides: ['2 LB', undefined],
    promoCode: 'PACK25',
    discountBs: 25,
  },
  {
    id: 'pack-resistencia',
    kicker: 'Stack 05 · Resistencia',
    title: 'Pack Energía & Resistencia',
    subtitle: 'Venom Inferno + Beta Alanine para sesiones intensas y prolongadas.',
    productIds: ['venom-inferno', 'dp-beta-alanine'],
    promoCode: 'PACK25',
    discountBs: 25,
  },
  {
    id: 'pack-volumen',
    kicker: 'Stack 06 · Inicio',
    title: 'Pack Volumen & Sabor',
    subtitle: 'Protein Phorm 2 lb + Creatina 30 serv para iniciar tu progreso.',
    productIds: ['protein-phorm', 'creatine-monohydrate'],
    sizeOverrides: ['2 LB', '30 SERV'],
    promoCode: 'PACK20',
    discountBs: 20,
  },
];

function resolveSizeAndPrice(product: Product, preferredSize?: string) {
  const sizes = product.sizes || [];
  let chosenSize = sizes[0] || 'STANDARD';
  if (preferredSize) {
    const found = sizes.find((s) => s.toUpperCase().includes(preferredSize.toUpperCase()));
    if (found) chosenSize = found;
  }
  const unitPrice = product.sizePrices?.[chosenSize] ?? product.price;
  const image = product.sizeImages?.[chosenSize] ?? product.image;
  return { size: chosenSize, price: unitPrice, image };
}

interface PackTubClusterProps {
  items: { product: Product; image: string }[];
  proteinRefPx: number;
  onSelectProduct: (id: string) => void;
  hoverDurationClass?: string;
  maxWidthPx?: number;
}

const PackTubCluster: React.FC<PackTubClusterProps> = ({
  items,
  proteinRefPx,
  onSelectProduct,
  hoverDurationClass = 'duration-500',
  maxWidthPx = 320,
}) => {
  if (items.length === 3) {
    const left = computeTubDisplayStyle(items[0].image, proteinRefPx);
    const center = computeTubDisplayStyle(items[1].image, proteinRefPx);
    const right = computeTubDisplayStyle(items[2].image, proteinRefPx);
    const leftOverlap = Math.round(left.visibleWidthPx * 0.34);
    const rightOverlap = Math.round(right.visibleWidthPx * 0.34);
    const leftCenterX = -(
      center.visibleWidthPx / 2 +
      left.visibleWidthPx / 2 -
      leftOverlap
    );
    const rightCenterX =
      center.visibleWidthPx / 2 +
      right.visibleWidthPx / 2 -
      rightOverlap;
    const sideDepthPx = Math.round(proteinRefPx * 0.028);
    const stageHeight = Math.max(
      center.boxHeightPx - center.bottomOffsetPx,
      left.boxHeightPx - left.bottomOffsetPx + sideDepthPx,
      right.boxHeightPx - right.bottomOffsetPx + sideDepthPx
    );

    return (
      <div
        className="relative w-full mx-auto"
        style={{ height: `${stageHeight}px`, maxWidth: `${maxWidthPx}px` }}
      >
        <div
          className="absolute z-10"
          style={{
            left: `calc(50% + ${leftCenterX + left.visibleCenterShiftPx}px)`,
            bottom: `${sideDepthPx - left.bottomOffsetPx}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <img
            src={items[0].image}
            alt={items[0].product.name}
            referrerPolicy="no-referrer"
            onClick={() => onSelectProduct(items[0].product.id)}
            style={{
              height: `${left.boxHeightPx}px`,
              transformOrigin: 'center bottom',
            }}
            className={`w-auto max-w-none object-contain editorial-tub-shadow cursor-pointer transition-transform ${hoverDurationClass} -rotate-[4deg] hover:scale-105`}
          />
        </div>

        <div
          className="absolute z-10"
          style={{
            left: `calc(50% + ${rightCenterX + right.visibleCenterShiftPx}px)`,
            bottom: `${sideDepthPx - right.bottomOffsetPx}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <img
            src={items[2].image}
            alt={items[2].product.name}
            referrerPolicy="no-referrer"
            onClick={() => onSelectProduct(items[2].product.id)}
            style={{
              height: `${right.boxHeightPx}px`,
              transformOrigin: 'center bottom',
            }}
            className={`w-auto max-w-none object-contain editorial-tub-shadow cursor-pointer transition-transform ${hoverDurationClass} rotate-[4deg] hover:scale-105`}
          />
        </div>

        <div
          className="absolute z-20"
          style={{
            left: `calc(50% + ${center.visibleCenterShiftPx}px)`,
            bottom: `${-center.bottomOffsetPx}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <img
            src={items[1].image}
            alt={items[1].product.name}
            referrerPolicy="no-referrer"
            onClick={() => onSelectProduct(items[1].product.id)}
            style={{
              height: `${center.boxHeightPx}px`,
              transformOrigin: 'center bottom',
            }}
            className={`w-auto max-w-none object-contain editorial-tub-shadow cursor-pointer transition-transform ${hoverDurationClass} hover:scale-105`}
          />
        </div>
      </div>
    );
  }

  const left = computeTubDisplayStyle(items[0].image, proteinRefPx);
  const right = computeTubDisplayStyle(items[1].image, proteinRefPx);
  const overlap = Math.round(
    Math.min(left.visibleWidthPx, right.visibleWidthPx) * 0.28
  );
  const totalW = left.visibleWidthPx + right.visibleWidthPx - overlap;
  const leftCenterX = -totalW / 2 + left.visibleWidthPx / 2;
  const rightCenterX = totalW / 2 - right.visibleWidthPx / 2;
  const stageHeight = Math.max(
    left.boxHeightPx - left.bottomOffsetPx,
    right.boxHeightPx - right.bottomOffsetPx
  );

  return (
    <div
      className="relative w-full mx-auto"
      style={{ height: `${stageHeight}px`, maxWidth: `${maxWidthPx}px` }}
    >
      <div
        className="absolute z-10"
        style={{
          left: `calc(50% + ${leftCenterX + left.visibleCenterShiftPx}px)`,
          bottom: `${-left.bottomOffsetPx}px`,
          transform: 'translateX(-50%)',
        }}
      >
        <img
          src={items[0].image}
          alt={items[0].product.name}
          referrerPolicy="no-referrer"
          onClick={() => onSelectProduct(items[0].product.id)}
          style={{
            height: `${left.boxHeightPx}px`,
            transformOrigin: 'center bottom',
          }}
          className={`w-auto max-w-none object-contain editorial-tub-shadow cursor-pointer transition-transform ${hoverDurationClass} -rotate-[3deg] hover:scale-105`}
        />
      </div>

      <div
        className="absolute z-20"
        style={{
          left: `calc(50% + ${rightCenterX + right.visibleCenterShiftPx}px)`,
          bottom: `${-right.bottomOffsetPx}px`,
          transform: 'translateX(-50%)',
        }}
      >
        <img
          src={items[1].image}
          alt={items[1].product.name}
          referrerPolicy="no-referrer"
          onClick={() => onSelectProduct(items[1].product.id)}
          style={{
            height: `${right.boxHeightPx}px`,
            transformOrigin: 'center bottom',
          }}
          className={`w-auto max-w-none object-contain editorial-tub-shadow cursor-pointer transition-transform ${hoverDurationClass} rotate-[3deg] hover:scale-105`}
        />
      </div>
    </div>
  );
};

export const PromotionsSection: React.FC<PromotionsSectionProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
  onAddPack,
  onNotify,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<SharePromoData | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'packs' | 'codes'>('all');

  const currentMonthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('es-ES', { month: 'long' })
        .format(new Date())
        .toUpperCase(),
    []
  );

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const formatPrice = (price: number, currency: string) => {
    const rounded = price % 1 === 0 ? price : Number(price.toFixed(2));
    return currency === 'Bs.' ? `${rounded} ${currency}` : `${currency}${rounded.toFixed(2)}`;
  };

  const curatedPacks = useMemo(() => {
    return CURATED_PACK_DEFS.map((def) => {
      const resolvedItems = def.productIds
        .map((id, idx) => {
          const prod = productMap.get(id);
          if (!prod || prod.soldOut) return null;
          const res = resolveSizeAndPrice(prod, def.sizeOverrides?.[idx]);
          return { product: prod, size: res.size, price: res.price, image: res.image };
        })
        .filter((x): x is { product: Product; size: string; price: number; image: string } => x !== null);

      if (resolvedItems.length < def.productIds.length) return null;
      const regularTotal = resolvedItems.reduce((sum, item) => sum + item.price, 0);
      const cappedDiscount = Math.min(MAX_DISCOUNT_BS, Math.max(0, def.discountBs));
      const promoTotal = Math.max(0, regularTotal - cappedDiscount);
      const includesGift =
        Boolean(def.giftLabel) ||
        resolvedItems.some(
          ({ product }) => product.brand === 'DRAGON PHARMA' && product.category !== 'sauces'
        );
      return {
        ...def,
        discountBs: cappedDiscount,
        items: resolvedItems,
        regularTotal,
        promoTotal,
        currency: resolvedItems[0].product.currency,
        includesGift,
        effectiveGiftLabel: def.giftLabel || 'Incluye accesorio gratis y envío sin costo',
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [productMap]);

  const featuredPack = curatedPacks.find((p) => p.featured) || curatedPacks[0];
  const gridPacks = curatedPacks.filter((p) => p.id !== featuredPack?.id);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore restricted clipboard errors
    }
    setCopiedCode(code);
    onNotify?.(`Código ${code} copiado.`);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2200);
  };

  const openPackShare = (pack: (typeof curatedPacks)[number]) => {
    const priceLabel = formatPrice(pack.promoTotal, pack.currency);
    const originalPriceLabel = formatPrice(pack.regularTotal, pack.currency);
    const itemsSummary = pack.items.map((it) => it.product.name).join(' + ');
    const itemsDetail = pack.items.map((it) => `${it.product.name} (${it.size})`).join(' + ');
    const giftText = pack.giftLabel
      ? pack.giftLabel.replace(/^Incluye\s+/i, '').replace(/\s+y envío.*$/i, '')
      : pack.includesGift
      ? 'Accesorio gratis incluido'
      : '';
    const savingsLabel = `Ahorras ${pack.discountBs} Bs.${giftText ? ` · ${giftText}` : ''}`;
    setShareTarget({
      id: pack.id,
      kicker: `${pack.kicker} · ${currentMonthLabel}`,
      title: pack.title,
      subtitle: itemsSummary,
      priceLabel,
      originalPriceLabel,
      savingsLabel,
      promoCode: pack.promoCode,
      promoDetail: `Descuento fijo de ${pack.discountBs} Bs. en pack`,
      images: pack.items.map((it) => it.image),
      badgeText: pack.items.length >= 3 ? '2 REGALOS' : `-${pack.discountBs} BS`,
      shareCaption: `${pack.title}: ${itemsDetail} por ${priceLabel} (antes ${originalPriceLabel}). Ahorras ${pack.discountBs} Bs. con el código ${pack.promoCode}.${
        pack.includesGift ? ` ${pack.effectiveGiftLabel}.` : ' Envío gratis desde 250 Bs.'
      } Validado por nutricionista y profesional del deporte · NEOSUPP.`,
    });
  };

  const openCodeShare = (offer: PromoCodeOffer) => {
    setShareTarget({
      id: `code-${offer.code.toLowerCase()}`,
      kicker: `Cupón de pack · ${currentMonthLabel}`,
      title: offer.title,
      subtitle: offer.minDetail,
      priceLabel: offer.discountLabel,
      promoCode: offer.code,
      promoDetail: offer.description,
      savingsLabel: 'Máximo 30 Bs. de descuento por pack',
      images: [],
      badgeText: offer.discountLabel,
      shareCaption: `Lleva tu pack en NEOSUPP y usa el código ${offer.code} para obtener ${offer.discountLabel}. ${offer.description} Envío gratis desde 250 Bs.`,
    });
  };

  const handleAddPackClick = (pack: (typeof curatedPacks)[number]) => {
    const packItems = pack.items.map(({ product, size }) => ({
      product,
      flavor: product.flavors?.[0] || 'DEFAULT',
      size,
    }));
    const discount: DiscountInfo = { type: 'fixed_pack', value: pack.discountBs };

    if (onAddPack) {
      onAddPack(packItems, discount, pack.promoCode, pack.title);
      return;
    }

    packItems.forEach((item) => {
      onAddToCart(item.product, item.flavor, item.size, 1);
    });
  };

  const showPacks = activeFilter === 'all' || activeFilter === 'packs';
  const showCodes = activeFilter === 'all' || activeFilter === 'codes';

  return (
    <div className="relative w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] overflow-hidden transition-colors duration-200">
      <div className="relative z-10 max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-20 space-y-14 md:space-y-20">
        {/* Editorial Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#EFEFEF] dark:border-[#232329] pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
              Promos en pack · {currentMonthLabel} · Hasta 30 Bs. de descuento
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight leading-[1.03] [text-wrap:balance]">
              <TextAnimation divideBy="word">Packs promocionales para entrenar y compartir</TextAnimation>
            </h1>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed max-w-xl">
              Todas nuestras promociones aplican exclusivamente en packs combinados, con descuentos directos de hasta 30 Bs. y pósters listos para publicar en redes.
            </p>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtrar promociones"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F3F4F6] dark:bg-[#1A1A20] w-fit shrink-0"
          >
            {[
              { id: 'all', label: 'Todo' },
              { id: 'packs', label: 'Packs' },
              { id: 'codes', label: 'Cupones' },
            ].map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Featured Promo Pack Hero */}
        {activeFilter === 'all' && featuredPack && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center liquid-glass-surface rounded-[28px] p-7 sm:p-10 md:p-12"
          >
            <div className="lg:col-span-5 flex flex-col items-center justify-end relative pt-10 pb-4 min-h-[290px] sm:min-h-[340px]">
              <div
                aria-hidden="true"
                className="editorial-stage-glow pointer-events-none absolute inset-4 rounded-full"
              />
              {/* Clinical Sports Nutritionist Seal */}
              <div className="absolute top-0 right-0 sm:top-2 sm:right-2 z-20">
                <NutritionistSeal size={90} />
              </div>

              <div className="relative z-10 w-full flex items-end justify-center editorial-float sm:scale-105 lg:scale-110 lg:origin-bottom">
                <PackTubCluster
                  items={featuredPack.items}
                  proteinRefPx={216}
                  onSelectProduct={onSelectProduct}
                  hoverDurationClass="duration-500"
                  maxWidthPx={320}
                />
              </div>
              <div
                aria-hidden="true"
                className="editorial-floor-oval editorial-shadow-breathe w-64 sm:w-72 lg:w-80 h-5 rounded-full mt-1"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#3B82F6] dark:text-[#60A5FA]">
                  {featuredPack.kicker} · -{featuredPack.discountBs} Bs. con {featuredPack.promoCode}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight leading-[1.05] [text-wrap:balance]">
                  {featuredPack.title}
                </h2>
                <p className="text-xs tracking-[0.12em] uppercase text-[#8E939C] dark:text-[#9CA3AF] font-medium leading-relaxed">
                  {featuredPack.items.map((it) => `${it.product.name} (${it.size})`).join(' · ')}
                </p>
              </div>

              <p className="text-sm text-[#525866] dark:text-[#A1A1AA] leading-relaxed max-w-xl">
                {featuredPack.subtitle}
              </p>

              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1">
                <span className="font-display text-4xl sm:text-5xl font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                  {formatPrice(featuredPack.promoTotal, featuredPack.currency)}
                </span>
                <span className="text-lg text-[#9CA3AF] dark:text-[#52525B] line-through tabular-nums">
                  {formatPrice(featuredPack.regularTotal, featuredPack.currency)}
                </span>
                <span className="text-xs font-semibold text-[#3B82F6] dark:text-[#60A5FA] tabular-nums">
                  Ahorras {featuredPack.discountBs} Bs.
                </span>
              </div>

              <div className="space-y-2">
                {featuredPack.includesGift && (
                  <div className="flex items-center gap-2 text-xs font-medium text-[#525866] dark:text-[#D1D5DB]">
                    <Gift className="w-4 h-4 text-[#3B82F6] dark:text-[#60A5FA]" strokeWidth={1.8} />
                    <span>{featuredPack.effectiveGiftLabel}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs font-medium text-[#525866] dark:text-[#D1D5DB]">
                  <ShieldCheck className="w-4 h-4 text-[#3B82F6] dark:text-[#60A5FA]" strokeWidth={1.8} />
                  <span>Pack validado por nutricionista y profesional del deporte · NEOSUPP</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleAddPackClick(featuredPack)}
                  className="editorial-blue-pill px-8 py-3 text-xs font-semibold tracking-wide cursor-pointer whitespace-nowrap"
                >
                  Añadir pack
                </button>
                <button
                  type="button"
                  onClick={() => openPackShare(featuredPack)}
                  className="px-6 py-3 rounded-full border border-[#D4D7DD] dark:border-[#3F3F46] text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] hover:border-[#111111] dark:hover:border-[#F5F5F7] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" strokeWidth={1.9} />
                  <span>Compartir pack</span>
                </button>
              </div>
            </div>
          </motion.section>
        )}

        {/* Curated Packs Grid */}
        {showPacks && (activeFilter === 'packs' ? curatedPacks : gridPacks).length > 0 && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#EFEFEF] dark:border-[#232329] pb-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                  Combos exclusivos · Descuento máx. 30 Bs.
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight mt-1">
                  {activeFilter === 'packs' ? 'Todos los packs disponibles' : 'Más packs en promoción'}
                </h2>
              </div>
              <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF] tabular-nums">
                {(activeFilter === 'packs' ? curatedPacks : gridPacks).length} packs listos para compartir
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(activeFilter === 'packs' ? curatedPacks : gridPacks).map((pack, idx) => (
                <motion.article
                  key={pack.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass-surface rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Layered Dual/Triple Product Stage with Coherent Real-World Scale */}
                  <div className="relative h-52 flex flex-col items-center justify-end pb-2">
                    <div
                      aria-hidden="true"
                      className="editorial-stage-glow pointer-events-none absolute inset-4 rounded-full"
                    />
                    <div className="absolute top-0 right-0 z-20">
                      <NutritionistSeal size={62} />
                    </div>
                    <div
                      className="relative z-10 w-full flex items-end justify-center editorial-float-soft"
                      style={{ animationDelay: `${idx * 0.45}s` }}
                    >
                      {(() => {
                        const tallest = Math.max(
                          ...pack.items.map((it) => getTubMetrics(it.image).visibleHeight)
                        );
                        const cardRefPx =
                          pack.items.length === 2
                            ? Math.round(156 * Math.min(1.38, 0.95 / Math.max(0.55, tallest)))
                            : 156;
                        return (
                          <PackTubCluster
                            items={pack.items}
                            proteinRefPx={cardRefPx}
                            onSelectProduct={onSelectProduct}
                            hoverDurationClass="duration-300"
                            maxWidthPx={260}
                          />
                        );
                      })()}
                    </div>
                  </div>

                  {/* Copy & Meta */}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                        {pack.kicker} · -{pack.discountBs} Bs.
                      </p>
                      <h3 className="font-display text-xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight">
                        {pack.title}
                      </h3>
                      <p className="text-xs text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
                        {pack.subtitle}
                      </p>
                      <p className="text-[11px] text-[#8E939C] dark:text-[#9CA3AF] pt-1">
                        {pack.items.map((it) => `${it.product.name} (${it.size})`).join(' · ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2 pt-4 border-t border-[#EFEFEF] dark:border-[#23232A]">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-display text-2xl font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                          {formatPrice(pack.promoTotal, pack.currency)}
                        </span>
                        <span className="text-xs text-[#9CA3AF] dark:text-[#52525B] line-through tabular-nums">
                          {formatPrice(pack.regularTotal, pack.currency)}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#3B82F6] dark:text-[#60A5FA] tabular-nums">
                        {pack.promoCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddPackClick(pack)}
                        className="editorial-blue-pill flex-1 py-2.5 px-4 text-xs font-semibold tracking-wide cursor-pointer whitespace-nowrap"
                      >
                        Añadir pack
                      </button>
                      <button
                        type="button"
                        onClick={() => openPackShare(pack)}
                        aria-label={`Compartir ${pack.title}`}
                        className="p-2.5 rounded-full border border-[#D4D7DD] dark:border-[#3F3F46] text-[#111111] dark:text-[#F5F5F7] hover:border-[#111111] dark:hover:border-[#F5F5F7] transition-colors cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" strokeWidth={1.9} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        )}

        {/* Active Pack Promo Codes */}
        {showCodes && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#EFEFEF] dark:border-[#232329] pb-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                  Solo en combos de 2+ unidades
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight mt-1">
                  Códigos de pack
                </h2>
              </div>
              <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">
                Tope máximo de descuento: 30 Bs.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PACK_PROMO_CODES.map((offer, idx) => {
                const isCopied = copiedCode === offer.code;
                return (
                  <motion.div
                    key={offer.code}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="liquid-glass-surface rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#3B82F6] dark:text-[#60A5FA]">
                        {offer.discountLabel} · {offer.minDetail}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
                        {offer.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-4 border-t border-[#EFEFEF] dark:border-[#23232A]">
                      <span className="font-display text-lg font-extrabold tracking-[0.1em] text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                        {offer.code}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCodeShare(offer)}
                          aria-label={`Compartir cupón ${offer.code}`}
                          className="p-2 rounded-full text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(offer.code)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isCopied
                              ? 'bg-[#3B82F6] text-white'
                              : 'bg-[#F3F4F6] dark:bg-[#1E1E24] text-[#111111] dark:text-[#F5F5F7] hover:bg-[#111111] dark:hover:bg-[#F5F5F7] hover:text-white dark:hover:text-[#0B0B0D]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <PromoShareModal
        promo={shareTarget}
        onClose={() => setShareTarget(null)}
        onNotify={onNotify}
      />
    </div>
  );
};
