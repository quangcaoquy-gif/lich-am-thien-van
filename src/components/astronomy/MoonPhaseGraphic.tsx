import React from 'react';

interface MoonPhaseGraphicProps {
  /** Illumination ratio from 0 to 1 (placeholder preview defaults to 0.14 waxing crescent) */
  illumination?: number;
  size?: number;
}

export const MoonPhaseGraphic: React.FC<MoonPhaseGraphicProps> = ({
  illumination = 0.14,
  size = 112,
}) => {
  const r = 38;
  const cx = 60;
  const cy = 60;
  // Geometric crescent path approximation for clean vector display
  const innerRx = Math.max(2, Math.abs(1 - illumination * 2) * r);
  const sweepInner = illumination > 0.5 ? 1 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-label="Minh họa pha mặt trăng"
      className="shrink-0"
    >
      {/* Outer scientific orbit ring */}
      <circle
        cx={cx}
        cy={cy}
        r={52}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.12}
        strokeWidth={1}
        strokeDasharray="3 4"
      />
      {/* Cardinal ticks */}
      <line x1={cx} y1={4} x2={cx} y2={10} stroke="currentColor" strokeOpacity={0.22} strokeWidth={1.2} />
      <line x1={cx} y1={110} x2={cx} y2={116} stroke="currentColor" strokeOpacity={0.22} strokeWidth={1.2} />
      <line x1={4} y1={cy} x2={10} y2={cy} stroke="currentColor" strokeOpacity={0.22} strokeWidth={1.2} />
      <line x1={110} y1={cy} x2={116} y2={cy} stroke="currentColor" strokeOpacity={0.22} strokeWidth={1.2} />

      {/* Unlit lunar disc */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        className="fill-[#E5E7EB] dark:fill-[#1D2432]"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.14}
        strokeWidth={1}
      />

      {/* Illuminated crescent/gibbous arc */}
      <path
        d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${innerRx} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`}
        className="fill-[#111827] dark:fill-[#F3F4F6]"
      />

      {/* Subtle satellite dot */}
      <circle cx={104} cy={32} r={2.5} fill="#3B82F6" />
    </svg>
  );
};
