import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getTubMetrics } from '../utils/promoVisuals';
import { drawNutritionistSealOnCanvas } from './NutritionistSeal';

export interface SharePromoData {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  originalPriceLabel?: string;
  savingsLabel?: string;
  promoCode: string;
  promoDetail: string;
  images: string[];
  badgeText?: string;
  footnote?: string;
  shareCaption: string;
}

interface PromoShareModalProps {
  promo: SharePromoData | null;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type PosterFormat = 'square' | 'story';
type PosterTheme = 'dark' | 'light';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  shadowColor: string,
  shadowScale = 1
) {
  const scale = Math.min(boxW / img.width, boxH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + (boxH - drawH) / 2;

  ctx.save();
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = 46 * shadowScale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 26 * shadowScale;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawFloorAlignedTub(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  src: string,
  centerX: number,
  floorY: number,
  proteinRefPx: number,
  shadowColor: string,
  rotationDeg = 0,
  shadowScale = 1
) {
  const metrics = getTubMetrics(src);
  const drawH = (proteinRefPx * metrics.visibleHeight) / metrics.fillH;
  const scale = drawH / img.height;
  const drawW = img.width * scale;
  const bottomPadPx = drawH * metrics.botPad;
  const visibleCenterShiftX =
    (0.5 - (metrics.leftPad + metrics.fillW / 2)) * drawW;

  ctx.save();
  ctx.translate(centerX, floorY);
  if (rotationDeg !== 0) {
    ctx.rotate((rotationDeg * Math.PI) / 180);
  }
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = 44 * shadowScale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 24 * shadowScale;
  ctx.drawImage(
    img,
    -drawW / 2 + visibleCenterShiftX,
    -drawH + bottomPadPx,
    drawW,
    drawH
  );
  ctx.restore();
}

const EXPORT_SCALE = 2; // 2160x2160 (Post 1:1) & 2160x3840 (4K Story 9:16)

async function renderPosterCanvas(
  canvas: HTMLCanvasElement,
  promo: SharePromoData,
  format: PosterFormat,
  theme: PosterTheme,
  renderScale = 1
) {
  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;
  canvas.width = Math.round(width * renderScale);
  canvas.height = Math.round(height * renderScale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with fallback font metrics
    }
  }

  const isDark = theme === 'dark';
  const bgTop = isDark ? '#0B0B0E' : '#FFFFFF';
  const bgBottom = isDark ? '#14161D' : '#F3F5F8';
  const ink = isDark ? '#F5F5F7' : '#111111';
  const muted = isDark ? '#9CA3AF' : '#6B7280';
  const accent = '#3B82F6';
  const hairline = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,17,17,0.08)';
  const glassFill = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.78)';
  const glassStroke = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(17,17,17,0.08)';
  const shadowColor = isDark ? 'rgba(0,0,0,0.72)' : 'rgba(17,17,17,0.18)';

  // Base gradient canvas
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, bgTop);
  bgGrad.addColorStop(1, bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft studio radial spotlight behind product
  const glowY = format === 'story' ? height * 0.45 : height * 0.44;
  const glow = ctx.createRadialGradient(
    width / 2,
    glowY,
    40,
    width / 2,
    glowY,
    format === 'story' ? 520 : 420
  );
  glow.addColorStop(0, isDark ? 'rgba(59,130,246,0.22)' : 'rgba(59,130,246,0.12)');
  glow.addColorStop(0.55, isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer editorial frame
  const pad = format === 'story' ? 64 : 52;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 48);
  ctx.fillStyle = glassFill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = glassStroke;
  ctx.stroke();

  const innerPad = format === 'story' ? 112 : 96;
  const contentW = width - innerPad * 2;

  // Top Header Row: N+ monogram & promo kicker
  const headerY = format === 'story' ? 168 : 136;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = '800 54px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('N+', innerPad, headerY);

  ctx.fillStyle = muted;
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NEOSUPP', innerPad + 84, headerY - 12);

  if (promo.badgeText) {
    ctx.textAlign = 'right';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const badgeW = ctx.measureText(promo.badgeText.toUpperCase()).width + 44;
    const badgeH = 48;
    drawRoundedRect(ctx, width - innerPad - badgeW, headerY - 40, badgeW, badgeH, 999);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(promo.badgeText.toUpperCase(), width - innerPad - badgeW / 2, headerY - 9);
  }

  // Hairline below header
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerPad, headerY + 26);
  ctx.lineTo(width - innerPad, headerY + 26);
  ctx.stroke();

  // Headline area
  let cursorY = format === 'story' ? headerY + 128 : headerY + 90;
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(promo.kicker.toUpperCase(), width / 2, cursorY);

  cursorY += format === 'story' ? 84 : 68;
  ctx.fillStyle = ink;
  const titleSize = format === 'story' ? 76 : 62;
  ctx.font = `800 ${titleSize}px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif`;
  const titleLines = wrapText(ctx, promo.title.toUpperCase(), contentW);
  titleLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, width / 2, cursorY + idx * (titleSize * 1.02));
  });
  cursorY += Math.min(2, titleLines.length) * (titleSize * 1.02);

  ctx.fillStyle = muted;
  ctx.font = `500 ${format === 'story' ? 28 : 23}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const subLines = wrapText(ctx, promo.subtitle, contentW - 40);
  ctx.fillText(subLines[0] || '', width / 2, cursorY + 14);
  cursorY += format === 'story' ? 46 : 36;

  // Product image showcase region
  const footerReserved = format === 'story' ? 500 : 276;
  const imgAreaTop = cursorY + 20;
  const imgAreaH = Math.max(220, height - footerReserved - imgAreaTop);

  const sourceEntries = promo.images.slice(0, 3);
  const loadedEntries = (
    await Promise.all(
      sourceEntries.map(async (src) => {
        const img = await loadImage(src);
        return img ? { img, src } : null;
      })
    )
  ).filter((entry): entry is { img: HTMLImageElement; src: string } => entry !== null);

  const floorY = imgAreaTop + imgAreaH - (format === 'story' ? 42 : 22);
  const maxRefVisible = Math.min(
    imgAreaH * (format === 'story' ? 0.74 : 0.86),
    format === 'story' ? 540 : 365
  );

  // Subtle grounded contact shadow beneath multi-product pack clusters
  const drawClusterShadow = (shadowHalfW: number) => {
    ctx.save();
    const grad = ctx.createRadialGradient(
      width / 2,
      floorY + 2,
      10,
      width / 2,
      floorY + 2,
      shadowHalfW
    );
    grad.addColorStop(0, isDark ? 'rgba(0,0,0,0.58)' : 'rgba(17,17,17,0.16)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.translate(width / 2, floorY + 2);
    ctx.scale(1, 0.14);
    ctx.translate(-width / 2, -(floorY + 2));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(width / 2, floorY + 2, shadowHalfW, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (loadedEntries.length === 1) {
    drawContainedImage(
      ctx,
      loadedEntries[0].img,
      innerPad + 30,
      imgAreaTop,
      contentW - 60,
      imgAreaH - 20,
      shadowColor,
      renderScale
    );
  } else if (loadedEntries.length === 2) {
    // Normalize tallest visible tub in the pair and overlap closely based on real visible widths
    const m0 = getTubMetrics(loadedEntries[0].src);
    const m1 = getTubMetrics(loadedEntries[1].src);
    const tallest = Math.max(m0.visibleHeight, m1.visibleHeight);
    const proteinRefPx = maxRefVisible / Math.max(0.55, tallest);
    const visW0 =
      ((proteinRefPx * m0.visibleHeight) / m0.fillH) *
      (loadedEntries[0].img.width / loadedEntries[0].img.height) *
      m0.fillW;
    const visW1 =
      ((proteinRefPx * m1.visibleHeight) / m1.fillH) *
      (loadedEntries[1].img.width / loadedEntries[1].img.height) *
      m1.fillW;
    const overlapRatio = format === 'square' ? 0.36 : 0.32;
    const overlap = Math.min(visW0, visW1) * overlapRatio;
    const totalW = visW0 + visW1 - overlap;
    const leftCenterX = width / 2 - totalW / 2 + visW0 / 2;
    const rightCenterX = width / 2 + totalW / 2 - visW1 / 2;

    drawClusterShadow(totalW * 0.56);
    drawFloorAlignedTub(
      ctx,
      loadedEntries[0].img,
      loadedEntries[0].src,
      leftCenterX,
      floorY,
      proteinRefPx,
      shadowColor,
      -2.5,
      renderScale
    );
    drawFloorAlignedTub(
      ctx,
      loadedEntries[1].img,
      loadedEntries[1].src,
      rightCenterX,
      floorY,
      proteinRefPx,
      shadowColor,
      2.5,
      renderScale
    );
  } else if (loadedEntries.length === 3) {
    // Tightly joined overlapping podium matching the hero card in both 1:1 Post and 9:16 Story
    const m0 = getTubMetrics(loadedEntries[0].src);
    const m1 = getTubMetrics(loadedEntries[1].src);
    const m2 = getTubMetrics(loadedEntries[2].src);
    const tallest = Math.max(m0.visibleHeight, m1.visibleHeight, m2.visibleHeight);
    const proteinRefPx = maxRefVisible / Math.max(0.7, tallest);
    const visW0 =
      ((proteinRefPx * m0.visibleHeight) / m0.fillH) *
      (loadedEntries[0].img.width / loadedEntries[0].img.height) *
      m0.fillW;
    const visW1 =
      ((proteinRefPx * m1.visibleHeight) / m1.fillH) *
      (loadedEntries[1].img.width / loadedEntries[1].img.height) *
      m1.fillW;
    const visW2 =
      ((proteinRefPx * m2.visibleHeight) / m2.fillH) *
      (loadedEntries[2].img.width / loadedEntries[2].img.height) *
      m2.fillW;
    const overlapRatio = format === 'square' ? 0.42 : 0.36;
    const leftOverlap = visW0 * overlapRatio;
    const rightOverlap = visW2 * overlapRatio;
    const leftCenterX = width / 2 - (visW1 / 2 + visW0 / 2 - leftOverlap);
    const rightCenterX = width / 2 + (visW1 / 2 + visW2 / 2 - rightOverlap);
    const totalW =
      rightCenterX + visW2 / 2 - (leftCenterX - visW0 / 2);
    const sideLift = Math.round(proteinRefPx * 0.025);

    drawClusterShadow(totalW * 0.56);
    // Back left
    drawFloorAlignedTub(
      ctx,
      loadedEntries[0].img,
      loadedEntries[0].src,
      leftCenterX,
      floorY - sideLift,
      proteinRefPx,
      shadowColor,
      -2.5,
      renderScale
    );
    // Back right
    drawFloorAlignedTub(
      ctx,
      loadedEntries[2].img,
      loadedEntries[2].src,
      rightCenterX,
      floorY - sideLift,
      proteinRefPx,
      shadowColor,
      2.5,
      renderScale
    );
    // Front center hero
    drawFloorAlignedTub(
      ctx,
      loadedEntries[1].img,
      loadedEntries[1].src,
      width / 2,
      floorY,
      proteinRefPx,
      shadowColor,
      0,
      renderScale
    );
  } else {
    // Typographic coupon poster visual
    ctx.save();
    const centerY = imgAreaTop + imgAreaH / 2;
    drawRoundedRect(ctx, width / 2 - 280, centerY - 120, 560, 240, 36);
    ctx.fillStyle = isDark ? 'rgba(59,130,246,0.14)' : 'rgba(59,130,246,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(59,130,246,0.45)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.font = '800 84px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(promo.promoCode, width / 2, centerY + 12);
    ctx.fillStyle = accent;
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(promo.priceLabel, width / 2, centerY + 68);
    ctx.restore();
  }

  // Stamp the NEOSUPP Nutritionist / Sports Professional trust seal on product posters
  if (loadedEntries.length > 0) {
    const sealRadius = format === 'story' ? 88 : 74;
    const sealX = width - innerPad - sealRadius + 8;
    const sealY = imgAreaTop + sealRadius - 6;
    drawNutritionistSealOnCanvas(ctx, sealX, sealY, sealRadius, isDark, renderScale);
  }

  // Bottom pricing & code card
  const bottomBlockY = height - footerReserved + 24;
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerPad, bottomBlockY);
  ctx.lineTo(width - innerPad, bottomBlockY);
  ctx.stroke();

  if (loadedEntries.length > 0) {
    // Price row
    const priceY = bottomBlockY + (format === 'story' ? 112 : 84);
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = `800 ${format === 'story' ? 88 : 72}px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(promo.priceLabel, innerPad, priceY);

    if (promo.originalPriceLabel) {
      const priceW = ctx.measureText(promo.priceLabel).width;
      ctx.fillStyle = muted;
      ctx.font = `600 ${format === 'story' ? 38 : 30}px "Plus Jakarta Sans", system-ui, sans-serif`;
      const strikeX = innerPad + priceW + 24;
      const strikeY = priceY - (format === 'story' ? 16 : 12);
      ctx.fillText(promo.originalPriceLabel, strikeX, strikeY);
      const strikeW = ctx.measureText(promo.originalPriceLabel).width;
      ctx.strokeStyle = muted;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(strikeX - 2, strikeY - (format === 'story' ? 12 : 10));
      ctx.lineTo(strikeX + strikeW + 2, strikeY - (format === 'story' ? 12 : 10));
      ctx.stroke();
    }

    // Code block right side
    const codeBoxW = format === 'story' ? 280 : 250;
    const codeBoxH = format === 'story' ? 106 : 90;
    const codeBoxX = width - innerPad - codeBoxW;
    const codeBoxY = priceY - codeBoxH + 14;
    drawRoundedRect(ctx, codeBoxX, codeBoxY, codeBoxW, codeBoxH, 24);
    ctx.fillStyle = isDark ? '#F5F5F7' : '#111111';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = isDark ? '#6B7280' : '#9CA3AF';
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('CÓDIGO', codeBoxX + codeBoxW / 2, codeBoxY + 34);

    ctx.fillStyle = isDark ? '#0B0B0D' : '#FFFFFF';
    ctx.font = `800 ${format === 'story' ? 36 : 32}px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(promo.promoCode, codeBoxX + codeBoxW / 2, codeBoxY + (format === 'story' ? 78 : 68));

    if (promo.savingsLabel) {
      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      ctx.font = `700 ${format === 'story' ? 26 : 22}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(promo.savingsLabel, innerPad, priceY + (format === 'story' ? 50 : 38));
    }
  } else {
    // Coupon details line
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = `700 ${format === 'story' ? 36 : 30}px "Barlow", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(promo.promoDetail, width / 2, bottomBlockY + 92);
    if (promo.savingsLabel) {
      ctx.fillStyle = accent;
      ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(promo.savingsLabel, width / 2, bottomBlockY + 140);
    }
  }

  // Footer meta line
  const footerY = height - (format === 'story' ? 120 : 96);
  ctx.textAlign = 'left';
  ctx.fillStyle = muted;
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    promo.footnote || 'Envío gratis desde 250 Bs. · Sucre y envíos nacionales',
    innerPad,
    footerY
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('NEOSUPP', width - innerPad, footerY);
}

export const PromoShareModal: React.FC<PromoShareModalProps> = ({
  promo,
  onClose,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<PosterFormat>('square');
  const [theme, setTheme] = useState<PosterTheme>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light'
  );
  const [rendering, setRendering] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  useEffect(() => {
    if (!promo || !canvasRef.current) return;
    let active = true;
    setRendering(true);
    renderPosterCanvas(canvasRef.current, promo, format, theme)
      .catch((err) => console.error('Poster render error:', err))
      .finally(() => {
        if (active) setRendering(false);
      });
    return () => {
      active = false;
    };
  }, [promo, format, theme]);

  useEffect(() => {
    if (!promo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [promo, onClose]);

  const getHighResCanvasBlob = async (): Promise<Blob | null> => {
    if (!promo) return null;
    const exportCanvas = document.createElement('canvas');
    await renderPosterCanvas(exportCanvas, promo, format, theme, EXPORT_SCALE);
    return new Promise((resolve) => {
      exportCanvas.toBlob((blob) => resolve(blob), 'image/png', 1);
    });
  };

  const buildFileName = () =>
    `neosupp-${promo?.id || 'promo'}-${
      format === 'story' ? 'story-2160x3840' : 'post-2160x2160'
    }.png`;

  const triggerBlobDownload = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildFileName();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    onNotify?.(
      `Imagen Ultra HD (${
        format === 'story' ? '2160×3840' : '2160×2160'
      } px) descargada.`
    );
  };

  const handleDownload = async () => {
    if (!promo) return;
    setDownloading(true);
    try {
      const blob = await getHighResCanvasBlob();
      if (!blob) {
        onNotify?.('No se pudo generar la imagen.');
        return;
      }
      triggerBlobDownload(blob);
    } finally {
      setDownloading(false);
    }
  };

  const handleNativeShare = async () => {
    if (!promo) return;
    setSharing(true);
    let blob: Blob | null = null;
    try {
      blob = await getHighResCanvasBlob();
      const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const text = `${promo.shareCaption}${shareUrl ? `\n\n${shareUrl}` : ''}`;

      if (blob && typeof navigator !== 'undefined' && navigator.share) {
        const file = new File([blob], buildFileName(), { type: 'image/png' });
        const canShareFiles =
          typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

        if (canShareFiles) {
          await navigator.share({
            title: `NEOSUPP · ${promo.title}`,
            text,
            files: [file],
          });
          onNotify?.('Promoción compartida.');
          return;
        }

        await navigator.share({
          title: `NEOSUPP · ${promo.title}`,
          text,
          url: shareUrl || undefined,
        });
        onNotify?.('Enlace compartido.');
        return;
      }

      // Fallback when Web Share API is unavailable (desktop browsers)
      if (blob) {
        triggerBlobDownload(blob);
      } else {
        onNotify?.('No se pudo generar la imagen.');
      }
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        console.error('Share error:', err);
        if (blob) {
          triggerBlobDownload(blob);
        } else {
          onNotify?.('No se pudo generar la imagen.');
        }
      }
    } finally {
      setSharing(false);
    }
  };

  const handleCopyCaption = async () => {
    if (!promo) return;
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const text = `${promo.shareCaption}${shareUrl ? `\n${shareUrl}` : ''}`;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopiedCaption(true);
    onNotify?.('Texto listo para pegar en redes.');
    setTimeout(() => setCopiedCaption(false), 2200);
  };

  const whatsappShareUrl = promo
    ? `https://wa.me/?text=${encodeURIComponent(
        `${promo.shareCaption}${
          typeof window !== 'undefined' ? `\n${window.location.origin}` : ''
        }`
      )}`
    : '#';

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {promo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compartir promoción"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 dark:bg-black/75 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-4xl max-h-[92dvh] flex flex-col liquid-glass-sheet border border-white/75 dark:border-white/10 rounded-[28px] overflow-hidden text-[#111111] dark:text-[#F5F5F7] shadow-2xl"
          >
            {/* Header */}
            <div className="shrink-0 px-6 sm:px-8 py-4 border-b border-[#EFEFEF] dark:border-[#23232A] flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                  Estudio para redes · NEOSUPP
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight">
                  Compartir promoción
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="p-2 -mr-2 text-[#8E939C] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.8} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
              {/* Live Poster Canvas Preview */}
              <div className="md:col-span-7 flex items-center justify-center">
                <div
                  className={`relative w-full overflow-hidden rounded-[22px] bg-[#F3F4F6] dark:bg-[#141418] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center ${
                    format === 'story' ? 'max-w-[270px] aspect-[9/16]' : 'max-w-[390px] aspect-square'
                  }`}
                >
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full object-contain block"
                  />
                  {rendering && (
                    <div className="absolute inset-0 bg-white/40 dark:bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-[#3B82F6]" />
                    </div>
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="md:col-span-5 space-y-6">
                {/* Format Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8E939C] dark:text-[#9CA3AF]">
                      Formato
                    </span>
                    <span className="text-[10px] font-semibold text-[#3B82F6] dark:text-[#60A5FA] tabular-nums">
                      {format === 'story' ? '2160 × 3840 px · 4K' : '2160 × 2160 px · HD'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 bg-[#F3F4F6] dark:bg-[#1E1E24] p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setFormat('square')}
                      className={`py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        format === 'square'
                          ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                          : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      Post (1:1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormat('story')}
                      className={`py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        format === 'story'
                          ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                          : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      Story (9:16)
                    </button>
                  </div>
                </div>

                {/* Theme Selector */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
                    Estilo de imagen
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 bg-[#F3F4F6] dark:bg-[#1E1E24] p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        theme === 'light'
                          ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                          : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      Claro
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`py-2 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        theme === 'dark'
                          ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                          : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                      }`}
                    >
                      Oscuro
                    </button>
                  </div>
                </div>

                {/* Share Actions */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    disabled={sharing || rendering}
                    onClick={handleNativeShare}
                    className="editorial-blue-pill w-full py-3.5 px-6 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {sharing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Share2 className="w-4 h-4" strokeWidth={1.9} />
                    )}
                    <span>Compartir imagen</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={rendering || downloading}
                      onClick={handleDownload}
                      className="py-2.5 px-4 rounded-full border border-[#D4D7DD] dark:border-[#3F3F46] text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] hover:border-[#111111] dark:hover:border-[#F5F5F7] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {downloading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" strokeWidth={1.9} />
                      )}
                      <span>{downloading ? 'Generando...' : 'Descargar'}</span>
                    </button>

                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-4 rounded-full border border-[#D4D7DD] dark:border-[#3F3F46] text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] hover:border-[#111111] dark:hover:border-[#F5F5F7] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.9} />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="w-full py-2.5 px-4 rounded-full bg-[#F3F4F6] dark:bg-[#1E1E24] text-xs font-semibold text-[#111111] dark:text-[#F5F5F7] hover:bg-[#E5E7EB] dark:hover:bg-[#2A2A32] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedCaption ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3B82F6]" strokeWidth={2.2} />
                        <span>Texto copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                        <span>Copiar descripción</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Caption Preview */}
                <div className="pt-3 border-t border-[#EFEFEF] dark:border-[#23232A]">
                  <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block mb-1.5">
                    Texto sugerido
                  </span>
                  <p className="text-[11px] text-[#525866] dark:text-[#9CA3AF] leading-relaxed whitespace-pre-line line-clamp-4">
                    {promo.shareCaption}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
