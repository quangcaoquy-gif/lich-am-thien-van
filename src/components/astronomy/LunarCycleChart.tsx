import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Orbit } from 'lucide-react';
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  convertSolarToLunar,
  getMoonPhase,
  getSolarMonthDays,
  toVietnamDateTime,
} from '../../engine';
import { BentoCard } from '../ui/BentoCard';

interface DailyMoonPoint {
  day: number;
  month: number;
  year: number;
  lunarDay: number;
  lunarMonth: number;
  isLeapMonth: boolean;
  illumination: number;
  phaseAngle: number;
  ageDays: number;
  phaseName: string;
  distanceKm: number;
  x: number;
  y: number;
}

type MilestoneKind = 'new' | 'first_quarter' | 'full' | 'last_quarter';

interface MoonMilestone {
  kind: MilestoneKind;
  label: string;
  shortLabel: string;
  color: string;
  point: DailyMoonPoint;
}

function angularDistance(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 360) + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

function buildSmoothSvgPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(
      1
    )}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export const LunarCycleChart: React.FC = React.memo(() => {
  const vnToday = useMemo(() => toVietnamDateTime(new Date()), []);
  const [viewYear, setViewYear] = useState<number>(vnToday.year);
  const [viewMonth, setViewMonth] = useState<number>(vnToday.month);
  const [selectedDay, setSelectedDay] = useState<number>(vnToday.day);

  const isCurrentMonth = viewYear === vnToday.year && viewMonth === vnToday.month;

  const { points, milestones, curvePath, areaPath } = useMemo(() => {
    const days = getSolarMonthDays(viewMonth, viewYear);
    const padX = 12;
    const width = 320;
    const topY = 14;
    const baseY = 90;
    const chartH = baseY - topY;
    const usableW = width - padX * 2;

    const pts: DailyMoonPoint[] = [];
    for (let d = 1; d <= days; d++) {
      const mInfo = getMoonPhase({ year: viewYear, month: viewMonth, day: d, hour: 12 });
      const lInfo = convertSolarToLunar(d, viewMonth, viewYear);
      const x = padX + ((d - 1) / Math.max(1, days - 1)) * usableW;
      const y = baseY - (mInfo.illumination / 100) * chartH;

      pts.push({
        day: d,
        month: viewMonth,
        year: viewYear,
        lunarDay: lInfo.day,
        lunarMonth: lInfo.month,
        isLeapMonth: lInfo.isLeapMonth,
        illumination: mInfo.illumination,
        phaseAngle: mInfo.phaseAngle,
        ageDays: mInfo.ageDays,
        phaseName: mInfo.phaseName,
        distanceKm: mInfo.distanceKm,
        x,
        y,
      });
    }

    const defs: Array<{
      kind: MilestoneKind;
      targetAngle: number;
      label: string;
      shortLabel: string;
      color: string;
    }> = [
      { kind: 'new', targetAngle: 0, label: 'Trăng non', shortLabel: 'Sóc (0%)', color: '#3F7EB3' },
      {
        kind: 'first_quarter',
        targetAngle: 90,
        label: 'Thượng huyền',
        shortLabel: 'Thượng huyền',
        color: '#3B8754',
      },
      { kind: 'full', targetAngle: 180, label: 'Trăng tròn', shortLabel: 'Vọng (100%)', color: '#F2A93B' },
      {
        kind: 'last_quarter',
        targetAngle: 270,
        label: 'Hạ huyền',
        shortLabel: 'Hạ huyền',
        color: '#D95338',
      },
    ];

    const foundMilestones: MoonMilestone[] = [];
    for (const def of defs) {
      let best: DailyMoonPoint | null = null;
      let bestDist = Infinity;
      for (const p of pts) {
        const dist = angularDistance(p.phaseAngle, def.targetAngle);
        if (dist < bestDist) {
          bestDist = dist;
          best = p;
        }
      }
      if (best && bestDist <= 14) {
        foundMilestones.push({
          kind: def.kind,
          label: def.label,
          shortLabel: def.shortLabel,
          color: def.color,
          point: best,
        });
      }
    }

    foundMilestones.sort((a, b) => a.point.day - b.point.day);

    const curve = buildSmoothSvgPath(pts);
    const area =
      pts.length > 1
        ? `${curve} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(
            1
          )} ${baseY} Z`
        : '';

    return { points: pts, milestones: foundMilestones, curvePath: curve, areaPath: area };
  }, [viewYear, viewMonth]);

  const activePoint =
    points.find((p) => p.day === selectedDay) ??
    (isCurrentMonth ? points[vnToday.day - 1] : points[0]);

  const shiftMonth = (delta: number) => {
    let nextM = viewMonth + delta;
    let nextY = viewYear;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    if (nextY < MIN_SUPPORTED_YEAR || nextY > MAX_SUPPORTED_YEAR) return;
    setViewYear(nextY);
    setViewMonth(nextM);
    setSelectedDay(nextY === vnToday.year && nextM === vnToday.month ? vnToday.day : 1);
  };

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <BentoCard delay={0} className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#F2A93B]/20 text-[#B87314] dark:text-[#FFE6A7]">
            <Orbit className="h-4 w-4" />
          </span>
          <h2 className="truncate text-[14.5px] font-extrabold text-ink-primary">
            Chu kỳ Mặt Trăng · T{viewMonth}/{viewYear}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94, y: 2 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => shiftMonth(-1)}
            aria-label="Tháng trước"
            className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94, y: 2 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => shiftMonth(1)}
            aria-label="Tháng sau"
            className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Smooth Sinusoidal SVG Illumination Chart */}
      <div className="mt-3.5 clay-subtle rounded-[22px] p-3">
        <svg viewBox="0 0 320 108" className="w-full h-28 overflow-visible">
          <defs>
            <linearGradient id="moon-curve-fill-warm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F2A93B" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F2A93B" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <line x1="12" y1="14" x2="308" y2="14" stroke="currentColor" strokeOpacity={0.1} strokeDasharray="2 3" />
          <line x1="12" y1="52" x2="308" y2="52" stroke="currentColor" strokeOpacity={0.12} strokeDasharray="2 3" />
          <line x1="12" y1="90" x2="308" y2="90" stroke="currentColor" strokeOpacity={0.18} />

          <text x="6" y="17" textAnchor="end" className="num-tabular text-[8px] font-bold fill-current opacity-45">
            100
          </text>
          <text x="6" y="55" textAnchor="end" className="num-tabular text-[8px] font-bold fill-current opacity-45">
            50
          </text>

          {areaPath && <path d={areaPath} fill="url(#moon-curve-fill-warm)" />}
          {curvePath && (
            <path
              d={curvePath}
              fill="none"
              stroke="#D98E2B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {milestones.map((ms) => (
            <g
              key={ms.kind}
              onClick={() => setSelectedDay(ms.point.day)}
              className="cursor-pointer"
            >
              <line
                x1={ms.point.x}
                y1={ms.point.y}
                x2={ms.point.x}
                y2={90}
                stroke={ms.color}
                strokeOpacity={0.35}
                strokeDasharray="2 2"
              />
              <circle
                cx={ms.point.x}
                cy={ms.point.y}
                r={4.2}
                fill={ms.color}
                stroke="var(--bg-card)"
                strokeWidth={1.3}
              />
              <text
                x={ms.point.x}
                y={102}
                textAnchor="middle"
                className="num-tabular text-[8.5px] font-bold fill-current opacity-75"
              >
                {ms.point.day}/{ms.point.month}
              </text>
            </g>
          ))}

          {activePoint && (
            <g>
              <circle cx={activePoint.x} cy={activePoint.y} r={9} fill="#D95338" fillOpacity={0.2} />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r={5}
                fill="#D95338"
                stroke="#FFFDF8"
                strokeWidth={1.6}
              />
            </g>
          )}

          {points.map((pt) => (
            <rect
              key={pt.day}
              x={pt.x - 4.5}
              y={8}
              width={9}
              height={88}
              fill="transparent"
              className="cursor-pointer"
              onClick={() => setSelectedDay(pt.day)}
            />
          ))}
        </svg>

        {activePoint && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-card)] px-3 py-2 text-[12px] border border-hairline shadow-sm">
            <div className="min-w-0">
              <span className="num-tabular font-extrabold text-ink-primary">
                {pad2(activePoint.day)}/{pad2(activePoint.month)}
              </span>
              <span className="mx-1.5 text-ink-secondary">·</span>
              <span className="font-serif-vn num-tabular font-bold text-[#B83B24] dark:text-[#FFE6A7]">
                {pad2(activePoint.lunarDay)}/{pad2(activePoint.lunarMonth)} ÂL
              </span>
              <span className="mx-1.5 text-ink-secondary">·</span>
              <span className="font-bold text-ink-primary">{activePoint.phaseName}</span>
            </div>
            <span className="num-tabular font-extrabold text-ink-primary">
              {activePoint.illumination.toFixed(1)}% · {activePoint.ageDays.toFixed(1)}n
            </span>
          </div>
        )}
      </div>

      {/* 4 Milestone 3D Chips */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {milestones.map((ms) => {
          const isSelected = ms.point.day === activePoint?.day;
          return (
            <motion.button
              key={ms.kind}
              type="button"
              whileTap={{ scale: 0.96, y: 1.5 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => setSelectedDay(ms.point.day)}
              className={`flex min-h-[48px] items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left transition-all ${
                isSelected ? 'clay-button ring-2 ring-terracotta/45' : 'clay-subtle opacity-90 hover:opacity-100'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
                  style={{ backgroundColor: ms.color }}
                />
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-bold text-ink-primary">
                    {ms.label}
                  </div>
                  <div className="font-serif-vn num-tabular text-[10.5px] text-ink-secondary">
                    {pad2(ms.point.lunarDay)}/{pad2(ms.point.lunarMonth)} ÂL
                  </div>
                </div>
              </div>
              <span className="num-tabular shrink-0 text-[12px] font-extrabold text-ink-primary">
                {pad2(ms.point.day)}/{pad2(ms.point.month)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </BentoCard>
  );
});
