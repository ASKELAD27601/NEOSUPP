import React from 'react';

interface NutritionistSealProps {
  className?: string;
  size?: number;
}

/**
 * Minimalist clinical trust seal for NEOSUPP sports-nutritionist validated packs.
 */
export const NutritionistSeal: React.FC<NutritionistSealProps> = ({
  className = '',
  size = 92,
}) => {
  return (
    <div
      className={`select-none pointer-events-none flex items-center justify-center rounded-full backdrop-blur-md bg-white/85 dark:bg-[#141418]/85 border border-[#111111]/12 dark:border-white/15 shadow-[0_8px_24px_-8px_rgba(17,17,17,0.18)] dark:shadow-[0_12px_28px_-8px_rgba(0,0,0,0.65)] ${className}`}
      style={{ width: size, height: size }}
      aria-label="Validado por nutricionista y profesional del deporte NEOSUPP"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full text-[#111111] dark:text-[#F5F5F7]"
        aria-hidden="true"
      >
        <defs>
          <path
            id="neosupp-seal-top"
            d="M 16,60 A 44,44 0 1,1 104,60"
          />
          <path
            id="neosupp-seal-bottom"
            d="M 104,60 A 44,44 0 1,1 16,60"
          />
        </defs>

        {/* Outer dashed precision ring */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Inner ring */}
        <circle
          cx="60"
          cy="60"
          r="33"
          fill="none"
          stroke="#3B82F6"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Curved top text */}
        <text
          fontSize="7.6"
          fontWeight="700"
          letterSpacing="1.35"
          fill="currentColor"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          <textPath href="#neosupp-seal-top" startOffset="50%" textAnchor="middle">
            VALIDADO · NUTRICIONISTA
          </textPath>
        </text>

        {/* Curved bottom text */}
        <text
          fontSize="6.8"
          fontWeight="600"
          letterSpacing="1.1"
          fill="currentColor"
          fillOpacity="0.72"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          <textPath href="#neosupp-seal-bottom" startOffset="50%" textAnchor="middle">
            PROF. DEL DEPORTE
          </textPath>
        </text>

        {/* Center shield + check mark */}
        <path
          d="M60 40 L74 45.5 V57.5 C74 67.2 68 75.5 60 79 C52 75.5 46 67.2 46 57.5 V45.5 Z"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M54.2 59.2 L58.2 63.2 L66.2 54.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Subtle monogram */}
        <text
          x="60"
          y="73.5"
          textAnchor="middle"
          fontSize="5.4"
          fontWeight="800"
          letterSpacing="0.8"
          fill="currentColor"
          fillOpacity="0.85"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          N+
        </text>
      </svg>
    </div>
  );
};

/**
 * Draws the exact same clinical circular trust seal onto an HTML5 Canvas poster.
 */
export function drawNutritionistSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  isDark: boolean,
  shadowScale = 1
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft elevation shadow + backdrop disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? 'rgba(20, 20, 26, 0.9)' : 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.6)' : 'rgba(17,17,17,0.16)';
  ctx.shadowBlur = 24 * shadowScale;
  ctx.shadowOffsetY = 8 * shadowScale;
  ctx.fill();
  ctx.restore();

  // Outer border
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(17,17,17,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dashed ring
  ctx.beginPath();
  ctx.setLineDash([4, 4]);
  ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(17,17,17,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner blue ring
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const ink = isDark ? '#F5F5F7' : '#111111';
  const mutedInk = isDark ? 'rgba(245,245,247,0.72)' : 'rgba(17,17,17,0.68)';

  // Helper to render text along a circular arc
  const drawArcText = (
    text: string,
    arcRadius: number,
    centerAngle: number,
    stepAngle: number,
    top: boolean,
    color: string,
    font: string
  ) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = stepAngle * (text.length - 1);
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const angle = top
        ? centerAngle - total / 2 + i * stepAngle
        : centerAngle + total / 2 - i * stepAngle;
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, top ? -arcRadius : arcRadius);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  };

  drawArcText(
    'NEOSUPP · NUTRICIONISTA',
    radius * 0.74,
    0,
    0.132,
    true,
    ink,
    `700 ${Math.round(radius * 0.14)}px "Plus Jakarta Sans", system-ui, sans-serif`
  );
  drawArcText(
    'VALIDADO DEPORTIVO',
    radius * 0.74,
    0,
    0.128,
    false,
    mutedInk,
    `600 ${Math.round(radius * 0.125)}px "Plus Jakarta Sans", system-ui, sans-serif`
  );

  // Center shield
  const s = radius * 0.017;
  ctx.beginPath();
  ctx.moveTo(0, -18 * s);
  ctx.lineTo(14 * s, -12.5 * s);
  ctx.lineTo(14 * s, 0);
  ctx.bezierCurveTo(14 * s, 10 * s, 8 * s, 17 * s, 0, 20.5 * s);
  ctx.bezierCurveTo(-8 * s, 17 * s, -14 * s, 10 * s, -14 * s, 0);
  ctx.lineTo(-14 * s, -12.5 * s);
  ctx.closePath();
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = Math.max(2, radius * 0.036);
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Checkmark
  ctx.beginPath();
  ctx.moveTo(-6 * s, 1 * s);
  ctx.lineTo(-1.5 * s, 5.5 * s);
  ctx.lineTo(7 * s, -4.5 * s);
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2.2, radius * 0.042);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}
