import React, { useState } from 'react';
import { Product } from '../types';
import { motion } from 'motion/react';
import { Check, Copy, Gift, Tag, Truck } from 'lucide-react';
import TextAnimation from './TextAnimation';

interface PromotionsSectionProps {
  products: Product[];
  onSelectProduct: (id: string) => void;
  onAddToCart: (product: Product, flavor: string, size: string, quantity: number) => void;
}

interface PromoCodeOffer {
  code: string;
  discountLabel: string;
  title: string;
  description: string;
  minDetail: string;
}

const MONTHLY_PROMO_CODES: PromoCodeOffer[] = [
  {
    code: 'DRAGON20',
    discountLabel: '20% OFF',
    title: 'Descuento Máximo del Mes',
    description: 'Aplica 20% de descuento directo sobre todo tu carrito al finalizar tu pedido.',
    minDetail: 'Válido en toda la tienda',
  },
  {
    code: 'NEO10',
    discountLabel: '10% OFF',
    title: 'Cupón NeoAthlete',
    description: 'Ideal para reposición mensual de proteínas, creatinas y salud celular.',
    minDetail: 'Sin monto mínimo',
  },
  {
    code: 'JESUS10',
    discountLabel: '-10 Bs./u',
    title: 'Bono Fijo por Suplemento',
    description: 'Descuento directo de 10 Bs. por cada suplemento participante en tu carrito.',
    minDetail: 'Acumulable por unidades',
  },
];

export const PromotionsSection: React.FC<PromotionsSectionProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const discountedProducts = products
    .filter((p) => !p.soldOut && p.originalPrice && p.originalPrice > p.price)
    .sort((a, b) => {
      const pctA = ((a.originalPrice! - a.price) / a.originalPrice!) * 100;
      const pctB = ((b.originalPrice! - b.price) / b.originalPrice!) * 100;
      return pctB - pctA;
    });

  const featuredPromo = discountedProducts[0];
  const currentMonthLabel = new Intl.DateTimeFormat('es-ES', { month: 'long' })
    .format(new Date())
    .toUpperCase();

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2200);
  };

  const formatPrice = (price: number, currency: string) =>
    currency === 'Bs.' ? `${price} ${currency}` : `${currency}${price.toFixed(2)}`;

  const calcPercent = (original: number, current: number) =>
    Math.round(((original - current) / original) * 100);

  return (
    <div className="relative w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] overflow-hidden transition-colors duration-200">
      <div
        aria-hidden="true"
        className="editorial-vertical-word absolute left-4 md:left-[8%] top-28 text-[96px] md:text-[170px] z-0 opacity-75"
      >
        PROMOS
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EFEFEF] dark:border-[#232329] pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
              Ofertas Vigentes · {currentMonthLabel}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight leading-[1.04]">
              <TextAnimation divideBy="word">Promociones y Descuentos del Mes</TextAnimation>
            </h1>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
              Precios especiales por tiempo limitado en fórmulas seleccionadas, cupones activos para usar en el carrito y envío gratuito en pedidos desde 250 Bs.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 liquid-glass-pill px-4 py-2.5 rounded-full text-xs font-medium text-[#111111] dark:text-[#F5F5F7] shrink-0 w-fit">
            <Truck className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.8} />
            <span>Envío gratis desde 250 Bs.</span>
          </div>
        </div>

        {/* Featured Promo of the Month */}
        {featuredPromo && featuredPromo.originalPrice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center liquid-glass-surface rounded-[28px] p-7 sm:p-10 md:p-12"
          >
            <div className="lg:col-span-5 flex items-center justify-center relative py-2">
              <div
                aria-hidden="true"
                className="editorial-stage-glow pointer-events-none absolute inset-4 rounded-full"
              />
              <span className="absolute top-0 left-0 z-10 bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-[10px] font-bold tracking-[0.18em] uppercase px-3.5 py-1.5 rounded-full">
                -{calcPercent(featuredPromo.originalPrice, featuredPromo.price)}% OFF
              </span>
              <div className="relative z-10 flex items-center justify-center editorial-float">
                <img
                  src={featuredPromo.image}
                  alt={featuredPromo.name}
                  onClick={() => onSelectProduct(featuredPromo.id)}
                  className="max-h-64 sm:max-h-72 w-auto object-contain editorial-tub-shadow cursor-pointer transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#3B82F6] dark:text-[#60A5FA]">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Promo Destacada del Mes</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight">
                  {featuredPromo.name}
                </h2>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8E939C] dark:text-[#9CA3AF] font-semibold">
                  {featuredPromo.brand || 'NEOSUPP'} · {featuredPromo.subtitle}
                </p>
              </div>

              <p className="text-sm text-[#525866] dark:text-[#A1A1AA] leading-relaxed max-w-xl">
                {featuredPromo.description}
              </p>

              <div className="flex flex-wrap items-baseline gap-4 pt-1">
                <span className="font-display text-4xl font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                  {formatPrice(featuredPromo.price, featuredPromo.currency)}
                </span>
                <span className="text-base text-[#9CA3AF] dark:text-[#52525B] line-through tabular-nums">
                  {formatPrice(featuredPromo.originalPrice, featuredPromo.currency)}
                </span>
                <span className="text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] bg-white dark:bg-[#1E1E24] border border-[#E5E7EB] dark:border-[#2E2E36] px-3 py-1 rounded-full">
                  Ahorras {formatPrice(featuredPromo.originalPrice - featuredPromo.price, featuredPromo.currency)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onAddToCart(
                      featuredPromo,
                      featuredPromo.flavors?.[0] || 'UNFLAVORED',
                      featuredPromo.sizes?.[0] || 'STANDARD',
                      1
                    )
                  }
                  className="editorial-blue-pill px-8 py-3 text-xs font-semibold tracking-wide cursor-pointer"
                >
                  Add to cart
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(featuredPromo.id)}
                  className="px-6 py-3 rounded-full border border-[#D4D7DD] dark:border-[#3F3F46] text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] hover:border-[#111111] dark:hover:border-[#F5F5F7] transition-colors cursor-pointer"
                >
                  Ver especificaciones
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Active Promo Codes */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                Cupones aplicables en carrito
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight mt-1">
                Códigos de descuento activos
              </h2>
            </div>
            <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">
              Copia e ingresa tu código al abrir el carrito
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MONTHLY_PROMO_CODES.map((offer, idx) => {
              const isCopied = copiedCode === offer.code;
              return (
                <motion.div
                  key={offer.code}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass-surface rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-[10px] font-bold tracking-[0.16em] uppercase px-3 py-1 rounded-full">
                        {offer.discountLabel}
                      </span>
                      <span className="text-[11px] text-[#8E939C] dark:text-[#9CA3AF] font-medium">
                        {offer.minDetail}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F3F4F6] dark:border-[#23232A]">
                    <span className="font-display text-base font-extrabold tracking-[0.14em] text-[#111111] dark:text-[#F5F5F7]">
                      {offer.code}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(offer.code)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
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
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Discounted Products Grid or Free Accessory Notice */}
        {discountedProducts.length > 0 ? (
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#EFEFEF] dark:border-[#232329] pb-5">
            <div>
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                Precios rebajados
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight mt-1">
                Suplementos con descuento
              </h2>
            </div>
            <span className="text-xs text-[#8E939C] dark:text-[#9CA3AF] tabular-nums">
              {discountedProducts.length} promociones activas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {discountedProducts.map((product, idx) => {
              const discountPct = calcPercent(product.originalPrice!, product.price);
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col justify-between bg-transparent"
                >
                  <div
                    onClick={() => onSelectProduct(product.id)}
                    className="relative aspect-[4/4.2] liquid-glass-surface rounded-[24px] flex items-center justify-center p-8 overflow-hidden cursor-pointer transition-all duration-300 group-hover:scale-[1.01]"
                  >
                    <span className="absolute top-4 left-4 z-10 bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] text-[10px] font-bold tracking-[0.16em] uppercase px-3 py-1 rounded-full">
                      -{discountPct}%
                    </span>

                    <div
                      className="flex items-center justify-center editorial-float-soft"
                      style={{ animationDelay: `${(idx % 6) * 0.45}s` }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="max-h-56 w-auto object-contain editorial-tub-shadow transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:-translate-y-1"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col flex-1 justify-between gap-4">
                    <div
                      onClick={() => onSelectProduct(product.id)}
                      className="cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                        <span>{product.brand || product.series}</span>
                        <span className="text-[#3B82F6] dark:text-[#60A5FA] font-bold">
                          Ahorra {formatPrice(product.originalPrice! - product.price, product.currency)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-tight tracking-tight group-hover:text-[#3B82F6] dark:group-hover:text-[#60A5FA] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#8E939C] dark:text-[#9CA3AF] line-clamp-1">{product.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[#111111] dark:text-[#F5F5F7] tabular-nums">
                          {formatPrice(product.price, product.currency)}
                        </span>
                        <span className="text-xs text-[#B5B9C0] dark:text-[#52525B] line-through tabular-nums">
                          {formatPrice(product.originalPrice!, product.currency)}
                        </span>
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
        </section>
        ) : (
        <section className="liquid-glass-surface rounded-[28px] p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#3B82F6] dark:text-[#60A5FA]">
              <Gift className="w-4 h-4" strokeWidth={2} />
              <span>Beneficio Dragon Pharma</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7] tracking-tight">
              Accesorio gratis incluido
            </h2>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
              Todos los suplementos Dragon Pharma incluyen un accesorio de regalo con tu compra y aplican para los cupones activos de arriba.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectProduct(products.find((p) => p.brand === 'DRAGON PHARMA')?.id || products[0].id)}
            className="editorial-blue-pill px-6 py-3 text-xs font-semibold tracking-wide cursor-pointer shrink-0"
          >
            Ver Dragon Pharma
          </button>
        </section>
        )}
      </div>
    </div>
  );
};
