export interface TubMetrics {
  /** Desired real-world visible tub height relative to a 2 lb Protein tub (1.0). */
  visibleHeight: number;
  /** Fraction of the PNG height occupied by non-transparent pixels. */
  fillH: number;
  /** Fraction of transparent padding below the visible tub base. */
  botPad: number;
  /** Fraction of the PNG width occupied by non-transparent pixels. */
  fillW: number;
  /** Fraction of transparent padding on the left edge. */
  leftPad: number;
  /** Fraction of transparent padding on the right edge. */
  rightPad: number;
}

export function getTubMetrics(imageSrc: string): TubMetrics {
  const lower = imageSrc.toLowerCase();

  // 2 lb Proteins (reference height 1.0)
  if (lower.includes('proteinphorm-')) {
    return { visibleHeight: 1.0, fillH: 0.902, botPad: 0.05, fillW: 0.528, leftPad: 0.226, rightPad: 0.246 };
  }
  if (lower.includes('wheyphorm-')) {
    return { visibleHeight: 1.0, fillH: 0.931, botPad: 0.043, fillW: 0.543, leftPad: 0.218, rightPad: 0.239 };
  }
  if (lower.includes('isophorm-')) {
    return { visibleHeight: 1.0, fillH: 0.971, botPad: 0.018, fillW: 0.567, leftPad: 0.205, rightPad: 0.228 };
  }

  // Creatines
  if (lower.includes('creatine-30serv')) {
    return { visibleHeight: 0.56, fillH: 0.685, botPad: 0.039, fillW: 0.627, leftPad: 0.181, rightPad: 0.192 };
  }
  if (lower.includes('creatine-60serv')) {
    return { visibleHeight: 0.67, fillH: 0.816, botPad: 0.036, fillW: 0.621, leftPad: 0.185, rightPad: 0.194 };
  }
  if (lower.includes('creatine-200serv')) {
    return { visibleHeight: 0.86, fillH: 0.85, botPad: 0.04, fillW: 0.62, leftPad: 0.19, rightPad: 0.19 };
  }
  if (lower.includes('creatine-')) {
    return { visibleHeight: 0.64, fillH: 0.8, botPad: 0.04, fillW: 0.62, leftPad: 0.19, rightPad: 0.19 };
  }

  // Pre-workouts (coherent ~same height as Creatine 30 serv!)
  if (lower.includes('venom-essentials')) {
    return { visibleHeight: 0.59, fillH: 0.928, botPad: 0.023, fillW: 0.855, leftPad: 0.075, rightPad: 0.07 };
  }
  if (lower.includes('venom-inferno')) {
    return { visibleHeight: 0.58, fillH: 0.883, botPad: 0.052, fillW: 0.662, leftPad: 0.17, rightPad: 0.168 };
  }
  if (lower.includes('venom-')) {
    return { visibleHeight: 0.61, fillH: 0.939, botPad: 0.026, fillW: 0.718, leftPad: 0.143, rightPad: 0.14 };
  }
  if (lower.includes('mrveinz-')) {
    return { visibleHeight: 0.59, fillH: 0.897, botPad: 0.052, fillW: 0.68, leftPad: 0.159, rightPad: 0.161 };
  }

  // Wellness, Amino & Burners
  if (lower.includes('l-carnitine')) {
    return { visibleHeight: 0.82, fillH: 0.928, botPad: 0.035, fillW: 0.278, leftPad: 0.362, rightPad: 0.36 };
  }
  if (lower.includes('multi-rx')) {
    return { visibleHeight: 0.53, fillH: 0.924, botPad: 0.029, fillW: 0.549, leftPad: 0.225, rightPad: 0.226 };
  }
  if (lower.includes('beta-alanine')) {
    return { visibleHeight: 0.54, fillH: 0.74, botPad: 0.113, fillW: 0.68, leftPad: 0.158, rightPad: 0.162 };
  }

  return { visibleHeight: 0.65, fillH: 0.88, botPad: 0.04, fillW: 0.62, leftPad: 0.19, rightPad: 0.19 };
}

/**
 * Returns the CSS container height (px), bottom transparent-padding shift (px),
 * actual visible bottle width (px), and horizontal center correction (px) so
 * square PNGs can be tightly overlapped based on real visible edges.
 */
export function computeTubDisplayStyle(imageSrc: string, proteinRefPx: number) {
  const m = getTubMetrics(imageSrc);
  const boxHeightPx = Math.round((proteinRefPx * m.visibleHeight) / m.fillH);
  const bottomOffsetPx = Math.round(boxHeightPx * m.botPad);
  const visibleWidthPx = Math.round(boxHeightPx * m.fillW);
  const visibleCenterShiftPx = Math.round(
    (0.5 - (m.leftPad + m.fillW / 2)) * boxHeightPx
  );
  return { boxHeightPx, bottomOffsetPx, visibleWidthPx, visibleCenterShiftPx };
}

