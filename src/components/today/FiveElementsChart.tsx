import React, { useId, useMemo } from 'react';
import { Compass } from 'lucide-react';
import { BentoCard, ElementBadge } from '../ui/BentoCard';
import { NGU_HANH_MAP, type NguHanhKey } from '../../theme/elements';
import type { FiveElementsAnalysis, SolarTermInfo } from '../../engine';

interface FiveElementsChartProps {
  fiveElements: FiveElementsAnalysis;
  solarTerm: SolarTermInfo;
  delay?: number;
}

const PENTAGON_ORDER: readonly NguHanhKey[] = ['hoa', 'tho', 'kim', 'thuy', 'moc'] as const;

const KHAC_EDGES: ReadonlyArray<readonly [number, number]> = [
  [4, 1],
  [1, 3],
  [3, 0],
  [0, 2],
  [2, 4],
];

const SINH_EDGES: ReadonlyArray<readonly [number, number]> = [
  [4, 0],
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
];

function getVertexCoords(index: number, cx: number, cy: number, radius: number) {
  const angleRad = ((-90 + index * 72) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

export const FiveElementsChart: React.FC<FiveElementsChartProps> = React.memo(({
  fiveElements,
  solarTerm,
  delay = 0.09,
}) => {
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `napam-glow-${uid}`;

  const cx = 90;
  const cy = 90;
  const radius = 58;
  const labelRadius = 77;

  const napAmEl = fiveElements.dayNapAm.element;
  const napAmMeta = NGU_HANH_MAP[napAmEl];

  const { vertices, radarPoints, refPentagonPoints } = useMemo(() => {
    const verts = PENTAGON_ORDER.map((key, idx) => ({
      key,
      meta: NGU_HANH_MAP[key],
      score: fiveElements.scores[key],
      pos: getVertexCoords(idx, cx, cy, radius),
      labelPos: getVertexCoords(idx, cx, cy, labelRadius),
    }));

    const radar = verts
      .map((v, idx) => {
        const rScaled = (Math.max(20, v.score) / 100) * (radius - 4);
        const pt = getVertexCoords(idx, cx, cy, rScaled);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

    const refPent = PENTAGON_ORDER.map((_, idx) => {
      const p = getVertexCoords(idx, cx, cy, radius * 0.54);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

    return { vertices: verts, radarPoints: radar, refPentagonPoints: refPent };
  }, [fiveElements.scores]);

  const termPct = Math.round(solarTerm.progressRatio * 100);
  const termColor = NGU_HANH_MAP[solarTerm.currentTerm.seasonElement];

  return (
    <BentoCard delay={delay} className="p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[182px_1fr] sm:items-center">
        {/* Left: Bold 3D Gem Pentagon / Radar Node Graph */}
        <div className="flex flex-col items-center justify-center rounded-[22px] clay-subtle py-3 px-2">
          <svg
            viewBox="0 0 180 180"
            className="h-[172px] w-[172px] overflow-visible"
            role="img"
            aria-label={`Biểu đồ Ngũ Hành ngày ${fiveElements.dayCanChi.name}, Nạp Âm ${fiveElements.dayNapAm.napAmName}`}
          >
            <defs>
              <filter id={glowFilterId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {PENTAGON_ORDER.map((key) => {
                const m = NGU_HANH_MAP[key];
                return (
                  <radialGradient
                    key={key}
                    id={`gem-${key}-${uid}`}
                    cx="32%"
                    cy="28%"
                    r="70%"
                  >
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="35%" stopColor={m.highlightHex} />
                    <stop offset="100%" stopColor={m.hex} />
                  </radialGradient>
                );
              })}
            </defs>

            {/* Inner reference pentagon */}
            <polygon
              points={refPentagonPoints}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.12}
              strokeWidth={1.1}
            />

            {/* Tương Khắc inner star (bolder dashed lines) */}
            <g>
              {KHAC_EDGES.map(([a, b]) => {
                const pa = vertices[a].pos;
                const pb = vertices[b].pos;
                const touchesNapAm =
                  vertices[a].key === napAmEl || vertices[b].key === napAmEl;
                return (
                  <line
                    key={`khac-${a}-${b}`}
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke="currentColor"
                    strokeOpacity={touchesNapAm ? 0.34 : 0.16}
                    strokeWidth={touchesNapAm ? 1.4 : 1.1}
                    strokeDasharray="3.2 3.2"
                  />
                );
              })}
            </g>

            {/* Tương Sinh outer pentagon (bolder solid lines) */}
            <g>
              {SINH_EDGES.map(([a, b]) => {
                const pa = vertices[a].pos;
                const pb = vertices[b].pos;
                const isDirectFlow =
                  vertices[a].key === napAmEl || vertices[b].key === napAmEl;
                return (
                  <line
                    key={`sinh-${a}-${b}`}
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke={isDirectFlow ? napAmMeta.hex : 'currentColor'}
                    strokeOpacity={isDirectFlow ? 0.72 : 0.24}
                    strokeWidth={isDirectFlow ? 2.1 : 1.4}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>

            {/* Daily Energy Radar Polygon (bolder & richer fill) */}
            <polygon
              points={radarPoints}
              fill={napAmMeta.hex}
              fillOpacity={0.22}
              stroke={napAmMeta.hex}
              strokeOpacity={0.82}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />

            {/* 5 3D Gem Nodes & Labels */}
            {vertices.map((v) => {
              const isPrimary = v.key === napAmEl;
              return (
                <g key={v.key}>
                  {isPrimary && (
                    <circle
                      cx={v.pos.x}
                      cy={v.pos.y}
                      r={13.5}
                      fill={v.meta.hex}
                      fillOpacity={0.24}
                      filter={`url(#${glowFilterId})`}
                    />
                  )}

                  {/* Subtle drop shadow under gem */}
                  <circle
                    cx={v.pos.x}
                    cy={v.pos.y + 1.5}
                    r={isPrimary ? 8.2 : 6.4}
                    fill="#2D1E17"
                    fillOpacity={0.18}
                  />

                  {/* 3D Gem sphere */}
                  <circle
                    cx={v.pos.x}
                    cy={v.pos.y}
                    r={isPrimary ? 8.2 : 6.4}
                    fill={`url(#gem-${v.key}-${uid})`}
                    stroke="var(--bg-card)"
                    strokeWidth={isPrimary ? 2 : 1.5}
                    filter={isPrimary ? `url(#${glowFilterId})` : undefined}
                  />

                  <text
                    x={v.labelPos.x}
                    y={v.labelPos.y + 3.5}
                    textAnchor="middle"
                    className={`text-[11px] ${
                      isPrimary ? 'font-extrabold fill-current' : 'font-bold fill-current opacity-80'
                    }`}
                    style={isPrimary ? { fill: v.meta.hex } : undefined}
                  >
                    {v.meta.name}
                  </text>
                </g>
              );
            })}

            {/* Center balance score */}
            <text
              x={cx}
              y={cy - 1}
              textAnchor="middle"
              className="num-tabular text-[12px] font-black fill-current"
            >
              {fiveElements.balanceIndex}%
            </text>
            <text
              x={cx}
              y={cy + 10.5}
              textAnchor="middle"
              className="text-[8.5px] font-bold fill-current opacity-60"
            >
              Cân bằng
            </text>
          </svg>

          <div className="mt-1 flex items-center gap-3 text-[10px] font-semibold text-ink-secondary">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block w-3.5 border-t-2 border-current opacity-65" />
              Tương sinh
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block w-3.5 border-t-2 border-dashed border-current opacity-45" />
              Tương khắc
            </span>
          </div>
        </div>

        {/* Right: Notion Summary & 3D Glossy Solar Term Progress Tube */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ElementBadge
              element={napAmEl}
              serif
              label={`${fiveElements.dayNapAm.elementName} · ${fiveElements.dayNapAm.napAmName}`}
            />
            <span className="font-serif-vn italic text-[11.5px] font-medium text-ink-secondary">
              {fiveElements.dayStemBranchRelation.label.split(' (')[0]}
            </span>
          </div>

          {/* 3D Tube Solar Term Progress */}
          <div className="rounded-[20px] clay-subtle px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Compass className="h-4 w-4 shrink-0 text-leaf" />
                <span className="font-serif-vn truncate text-[13.5px] font-bold text-ink-primary">
                  Tiết {solarTerm.currentTerm.name}
                </span>
              </div>
              <span className="num-tabular text-[12px] font-extrabold text-ink-primary">
                {termPct}%
              </span>
            </div>

            {/* 3D Rounded Tube with Inner Shadow & Glossy Highlight */}
            <div
              className="mt-2 h-3 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-black/35 p-[2px]"
              style={{
                boxShadow:
                  'inset 0 2px 4px rgba(90, 52, 28, 0.18), 0 1px 0 rgba(255, 255, 255, 0.7)',
              }}
            >
              <div
                className="relative h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(8, termPct)}%`,
                  background: `linear-gradient(180deg, ${termColor.highlightHex} 0%, ${termColor.hex} 100%)`,
                  boxShadow: `0 1px 3px ${termColor.softBorder}`,
                }}
              >
                {/* Specular highlight beam */}
                <span className="pointer-events-none absolute inset-x-1 top-[1.5px] h-[2px] rounded-full bg-white/60" />
              </div>
            </div>

            <p className="num-tabular mt-1.5 text-[11px] font-semibold text-ink-secondary">
              {solarTerm.calendarDaysUntilNext === 0
                ? `Giao tiết ${solarTerm.nextTerm.name} hôm nay (${solarTerm.nextTerm.timeStr})`
                : `Còn ${solarTerm.calendarDaysUntilNext} ngày tới ${solarTerm.nextTerm.name}`}
            </p>
          </div>

          {/* Phù hợp / Lưu ý tags */}
          <div className="flex flex-col gap-2 text-[12px] leading-snug">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 rounded-lg bg-[#3B8754]/15 px-2 py-0.5 text-[10.5px] font-extrabold text-[#235937] dark:text-[#72C763]">
                Phù hợp
              </span>
              <span className="text-ink-primary font-medium">
                {fiveElements.guidance.recommended[0]}
              </span>
            </div>

            <div className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 rounded-lg bg-[#D95338]/14 px-2 py-0.5 text-[10.5px] font-extrabold text-[#B83B24] dark:text-[#F28B74]">
                Lưu ý
              </span>
              <span className="text-ink-secondary font-medium">
                {fiveElements.guidance.limit[0]}
              </span>
            </div>
          </div>
        </div>
      </div>
    </BentoCard>
  );
});
