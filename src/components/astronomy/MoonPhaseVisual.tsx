import React, { useId } from 'react';

export interface MoonPhaseVisualProps {
  /** Ecliptic cycle phase angle in degrees [0, 360): 0 = New, 90 = First Quarter, 180 = Full, 270 = Last Quarter */
  phaseAngle: number;
  /** Illuminated surface percentage 0..100 */
  illumination: number;
  /** Vietnamese phase name */
  phaseName?: string;
  /** Size in pixels */
  size?: number;
  /** Show concise caption below the SVG */
  showCaption?: boolean;
}

function buildLitMoonPath(cx: number, cy: number, r: number, phaseAngle: number): string | null {
  const angle = ((phaseAngle % 360) + 360) % 360;
  if (angle < 0.8 || angle > 359.2) {
    return null;
  }
  if (angle > 179.2 && angle < 180.8) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }

  const rad = (angle * Math.PI) / 180;
  const rx = Math.max(0.01, Math.abs(Math.cos(rad)) * r);
  const topY = cy - r;
  const botY = cy + r;

  if (angle <= 180) {
    const sweepTerm = angle > 90 ? 1 : 0;
    return `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${rx} ${r} 0 0 ${sweepTerm} ${cx} ${topY} Z`;
  }

  const sweepTerm = angle < 270 ? 0 : 1;
  return `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${rx} ${r} 0 0 ${sweepTerm} ${cx} ${topY} Z`;
}

export const MoonPhaseVisual: React.FC<MoonPhaseVisualProps> = React.memo(({
  phaseAngle,
  illumination,
  phaseName,
  size = 114,
  showCaption = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `moon-clip-${uid}`;
  const shadowGradId = `moon-shadow-${uid}`;
  const litGradId = `moon-lit-${uid}`;
  const glowGradId = `moon-glow-${uid}`;
  const mariaGradId = `moon-maria-${uid}`;

  const cx = 64;
  const cy = 64;
  const r = 40;

  const litPath = buildLitMoonPath(cx, cy, r, phaseAngle);
  const glowIntensity = 0.3 + (Math.min(100, Math.max(0, illumination)) / 100) * 0.55;

  const orbitRad = (((phaseAngle - 90) % 360) * Math.PI) / 180;
  const dotX = cx + 53 * Math.cos(orbitRad);
  const dotY = cy + 53 * Math.sin(orbitRad);

  const formattedPct =
    illumination > 0 && illumination < 10 ? illumination.toFixed(1) : Math.round(illumination);

  return (
    <div className="flex flex-col items-center shrink-0">
      <div className="relative flex items-center justify-center">
        {/* Warm amber/cream moonlight aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full blur-xl opacity-45 dark:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle, rgba(255,230,167,${glowIntensity * 0.55}) 0%, rgba(242,169,59,${glowIntensity * 0.2}) 50%, transparent 74%)`,
          }}
        />

        <svg
          width={size}
          height={size}
          viewBox="0 0 128 128"
          role="img"
          aria-label={
            phaseName
              ? `${phaseName}, chiếu sáng ${formattedPct}%`
              : `Pha Mặt Trăng chiếu sáng ${formattedPct}%`
          }
          className="relative overflow-visible drop-shadow-[0_8px_14px_rgba(120,72,42,0.18)] dark:drop-shadow-[0_8px_18px_rgba(255,230,167,0.16)]"
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx={cx} cy={cy} r={r} />
            </clipPath>

            {/* Warm 3D earthshine clay shadow */}
            <radialGradient id={shadowGradId} cx="38%" cy="35%" r="72%">
              <stop offset="0%" stopColor="#6D5A52" stopOpacity="0.88" />
              <stop offset="65%" stopColor="#4A3C38" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#322725" stopOpacity="1" />
            </radialGradient>

            {/* Warm 3D Pixar-style cream & honey moonlight */}
            <radialGradient id={litGradId} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#FFFDF7" />
              <stop offset="52%" stopColor="#FFEFC4" />
              <stop offset="86%" stopColor="#F4CA74" />
              <stop offset="100%" stopColor="#DDA74D" />
            </radialGradient>

            {/* Soft warm craters */}
            <radialGradient id={mariaGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#B8833D" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#B8833D" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="52%" stopColor="#FFE6A7" stopOpacity={glowIntensity * 0.34} />
              <stop offset="100%" stopColor="#FFE6A7" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft ambient halo */}
          <circle cx={cx} cy={cy} r={r + 14} fill={`url(#${glowGradId})`} />

          {/* Orbital precision ring */}
          <circle
            cx={cx}
            cy={cy}
            r={53}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.16}
            strokeWidth={1}
            strokeDasharray="3 4"
          />

          {/* Moon 3D Clay Sphere */}
          <g clipPath={`url(#${clipId})`}>
            <circle cx={cx} cy={cy} r={r} fill={`url(#${shadowGradId})`} />

            {/* Shadow-side subtle texture */}
            <g opacity={0.28}>
              <ellipse cx={cx - 10} cy={cy - 9} rx={13} ry={10} fill={`url(#${mariaGradId})`} />
              <ellipse cx={cx + 11} cy={cy - 4} rx={11} ry={9} fill={`url(#${mariaGradId})`} />
            </g>

            {/* Lit hemisphere */}
            {litPath && (
              <g>
                <path d={litPath} fill={`url(#${litGradId})`} />
                <g opacity={0.7}>
                  <ellipse cx={cx - 11} cy={cy - 10} rx={12} ry={9} fill={`url(#${mariaGradId})`} />
                  <ellipse cx={cx + 12} cy={cy - 5} rx={11} ry={10} fill={`url(#${mariaGradId})`} />
                  <ellipse cx={cx + 6} cy={cy + 8} rx={9} ry={7} fill={`url(#${mariaGradId})`} />
                  <circle cx={cx - 6} cy={cy + 20} r={2.4} fill="#C69043" fillOpacity={0.25} />
                  <circle cx={cx + 15} cy={cy + 11} r={2.1} fill="#C69043" fillOpacity={0.22} />
                </g>
              </g>
            )}

            {/* Soft 3D top-left specular highlight rim */}
            <ellipse
              cx={cx - 14}
              cy={cy - 16}
              rx={16}
              ry={9}
              transform={`rotate(-28 ${cx - 14} ${cy - 16})`}
              fill="#FFFFFF"
              fillOpacity={litPath ? 0.22 : 0.08}
            />

            {/* Soft bottom-right 3D sphere shading */}
            <circle
              cx={cx}
              cy={cy}
              r={r - 0.6}
              fill="none"
              stroke="#3B2416"
              strokeOpacity={0.22}
              strokeWidth={1.8}
            />
          </g>

          {/* Warm outer rim */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#FFFDF8"
            strokeOpacity={0.45}
            strokeWidth={1}
          />

          {/* Orbital position jewel dot */}
          <circle cx={dotX} cy={dotY} r={3} fill="#D95338" stroke="#FFFDF8" strokeWidth={1} />
        </svg>
      </div>

      {showCaption && (
        <p className="num-tabular mt-1 text-center text-[11px] font-bold text-ink-primary">
          {phaseName ?? 'Mặt Trăng'}{' '}
          <span className="text-ink-secondary font-medium">•</span>{' '}
          <span className="text-[#B83B24] dark:text-[#FFE6A7]">{formattedPct}% sáng</span>
        </p>
      )}
    </div>
  );
});
