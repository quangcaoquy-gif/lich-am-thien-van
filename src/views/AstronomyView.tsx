import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { analyzeFiveElements } from '../engine';
import { LunarCycleChart } from '../components/astronomy/LunarCycleChart';
import { SolarTermWheel } from '../components/astronomy/SolarTermWheel';
import { BentoCard, ElementBadge } from '../components/ui/BentoCard';
import { NGU_HANH_LIST, NGU_HANH_MAP } from '../theme/elements';

export const AstronomyView: React.FC = () => {
  const fiveElements = useMemo(() => analyzeFiveElements(new Date()), []);
  const dominantMeta = NGU_HANH_MAP[fiveElements.dominantElement];

  return (
    <div className="flex flex-col gap-3.5">
      <LunarCycleChart />
      <SolarTermWheel />

      {/* Real-time Ngũ Hành 3D Tube Energy Breakdown */}
      <BentoCard delay={0.1}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D95338]/14 text-terracotta">
              <Activity className="h-4 w-4" />
            </span>
            <h2 className="truncate text-[14.5px] font-extrabold text-ink-primary">
              Năng lượng Ngũ hành hôm nay
            </h2>
          </div>
          <ElementBadge
            element={fiveElements.dominantElement}
            serif
            label={`Vượng ${dominantMeta.name}`}
          />
        </div>

        <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-secondary">
          {fiveElements.guidance.summary}
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {NGU_HANH_LIST.map((el) => {
            const point = fiveElements.chartData.find((c) => c.key === el.key);
            const pct = point?.score ?? 50;
            return (
              <div key={el.key} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${el.highlightHex}, ${el.hex})`,
                      }}
                    />
                    <span className="font-serif-vn font-bold text-ink-primary">{el.name}</span>
                    <span className="truncate text-[11px] font-medium text-ink-secondary">
                      {point?.relationLabel} · {el.meaning}
                    </span>
                  </div>
                  <span className="num-tabular shrink-0 font-extrabold text-ink-primary">
                    {pct}%
                  </span>
                </div>

                {/* 3D Glossy Tube */}
                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-black/35 p-[2px]"
                  style={{
                    boxShadow:
                      'inset 0 2px 3px rgba(90, 52, 28, 0.16), 0 1px 0 rgba(255, 255, 255, 0.65)',
                  }}
                >
                  <div
                    className="relative h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(8, pct)}%`,
                      background: `linear-gradient(180deg, ${el.highlightHex} 0%, ${el.hex} 100%)`,
                    }}
                  >
                    <span className="pointer-events-none absolute inset-x-1 top-[1.5px] h-[2px] rounded-full bg-white/55" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </BentoCard>
    </div>
  );
};
