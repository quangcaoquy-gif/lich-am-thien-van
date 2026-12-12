import React from 'react';
import { motion } from 'framer-motion';
import type { DailyAlmanacInfo, MoonPhaseInfo } from '../../engine';
import { MoonPhaseVisual } from '../astronomy/MoonPhaseVisual';

interface VietnameseVillageHeroProps {
  almanac: DailyAlmanacInfo;
  moonPhase: MoonPhaseInfo;
}

const DARK_FIREFLIES = [
  { x: '18%', y: '56%', size: 4, dur: 4.4, dx: 7, dy: -9, delay: 0 },
  { x: '34%', y: '34%', size: 3, dur: 5.2, dx: -6, dy: 7, delay: 0.6 },
  { x: '68%', y: '44%', size: 4, dur: 4.8, dx: -8, dy: -7, delay: 0.3 },
  { x: '78%', y: '62%', size: 3.5, dur: 5.8, dx: 6, dy: 8, delay: 1.1 },
  { x: '52%', y: '68%', size: 3, dur: 4.1, dx: 5, dy: -6, delay: 0.8 },
  { x: '26%', y: '72%', size: 3.5, dur: 6.0, dx: -5, dy: -8, delay: 1.4 },
];

export const VietnameseVillageHero: React.FC<VietnameseVillageHeroProps> = React.memo(({
  almanac,
  moonPhase,
}) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="clay-card relative overflow-hidden rounded-[30px] bg-[#F3EBDC] dark:bg-[#15243D] transition-colors duration-500"
    >
      {/* Top 3D Diorama Stage (unobstructed roof, banana trees, clouds & moon) */}
      <div className="relative h-[228px] sm:h-[246px] w-full overflow-hidden select-none">
        {/* Gentle 5-second floating motion */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative h-full w-full"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 92% 88% at 50% 48%, #000 66%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 92% 88% at 50% 48%, #000 66%, transparent 100%)',
          }}
        >
          {/* Day Mode Diorama */}
          <img
            src="/images/day.png"
            alt="Tiểu cảnh mái ngói đỏ và tàu lá chuối ban ngày"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.12] object-cover object-center opacity-100 dark:opacity-0 transition-opacity duration-500"
          />

          {/* Night Mode Diorama */}
          <img
            src="/images/night.png"
            alt="Tiểu cảnh mái ngói đỏ đèn lồng đêm trăng"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.12] object-cover object-center opacity-0 dark:opacity-100 transition-opacity duration-500"
          />
        </motion.div>

        {/* Soft edge blend gradients matching card surface (#F3EBDC / #15243D) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F3EBDC] via-[#F3EBDC]/60 to-transparent dark:from-[#15243D] dark:via-[#15243D]/60 transition-colors duration-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#F3EBDC]/85 to-transparent dark:from-[#15243D]/85 transition-colors duration-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F3EBDC]/85 to-transparent dark:from-[#15243D]/85 transition-colors duration-500"
        />

        {/* Subtle Dark Mode Twinkling Fireflies */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-500"
        >
          {DARK_FIREFLIES.map((ff, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full bg-[#FFE6A7]"
              style={{
                left: ff.x,
                top: ff.y,
                width: ff.size,
                height: ff.size,
                boxShadow: '0 0 8px 2px rgba(255, 230, 167, 0.65)',
              }}
              animate={{
                x: [0, ff.dx, 0],
                y: [0, ff.dy, 0],
                opacity: [0.2, 0.95, 0.2],
                scale: [0.85, 1.2, 0.85],
              }}
              transition={{
                duration: ff.dur,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: ff.delay,
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom Frosted-Clay Information Card (zero overlap with roof & banana leaves) */}
      <div className="relative z-10 -mt-3 px-3.5 pb-3.5">
        <div
          className="rounded-[24px] border border-white/75 bg-[#FFFDF8]/84 px-4 py-3.5 backdrop-blur-md dark:border-[#FFE6A7]/15 dark:bg-[#1E2B44]/82 transition-colors duration-500"
          style={{
            boxShadow:
              'inset 0 1.5px 3px rgba(255,255,255,0.75), 0 8px 20px -6px rgba(90,52,28,0.16)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Left: Weekday, Large Solar Date, & Traditional Lunar/Can Chi */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-[#D95338]/14 dark:bg-[#FFE6A7]/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#B83B24] dark:text-[#FFE6A7]">
                  {almanac.solar.weekdayName}
                </span>
                {almanac.lunar.isNewMoonDay && (
                  <span className="rounded-full bg-[#3F7EB3]/16 px-2 py-0.5 text-[10px] font-bold text-[#2F6390] dark:text-[#93C5FD]">
                    Ngày Sóc
                  </span>
                )}
                {almanac.lunar.isFullMoonDay && (
                  <span className="rounded-full bg-[#F2A93B]/22 px-2 py-0.5 text-[10px] font-bold text-[#9A6010] dark:text-[#FFE6A7]">
                    Ngày Vọng
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span
                  className="num-tabular text-[44px] font-black leading-none tracking-tight text-[#2D1E17] dark:text-[#FFE6A7]"
                  style={{
                    textShadow: '0 2px 0 rgba(184, 146, 114, 0.22)',
                  }}
                >
                  {almanac.solar.day}
                </span>
                <div className="flex flex-col">
                  <span className="num-tabular text-[15px] font-extrabold text-ink-primary">
                    Tháng {almanac.solar.month}, {almanac.solar.year}
                  </span>
                  <span className="font-serif-vn text-[12.5px] font-semibold text-[#B83B24] dark:text-[#FFE6A7]">
                    {almanac.lunar.day} Tháng {almanac.lunar.month}
                    {almanac.lunar.isLeapMonth ? ' (Nhuận)' : ''} Âm lịch
                  </span>
                </div>
              </div>

              <p className="font-serif-vn mt-1.5 text-[12px] font-medium text-ink-secondary">
                Ngày{' '}
                <span className="font-semibold text-ink-primary">
                  {almanac.canChi.day.name}
                </span>{' '}
                <span className="opacity-50">•</span> Tháng {almanac.canChi.month.name}{' '}
                <span className="opacity-50">•</span> Năm {almanac.canChi.year.name}
              </p>
            </div>

            {/* Right: Accurate Live Moon Phase Badge */}
            <div className="flex flex-col items-center shrink-0 rounded-2xl clay-subtle px-2.5 py-2">
              <MoonPhaseVisual
                phaseAngle={moonPhase.phaseAngle}
                illumination={moonPhase.illumination}
                phaseName={moonPhase.phaseName}
                size={68}
                showCaption={false}
              />
              <span className="mt-1 max-w-[92px] text-center text-[10px] font-bold leading-tight text-ink-primary">
                {moonPhase.phaseName}
              </span>
              <span className="num-tabular text-[10px] font-extrabold text-[#B83B24] dark:text-[#FFE6A7]">
                {moonPhase.illumination > 0 && moonPhase.illumination < 10
                  ? moonPhase.illumination.toFixed(1)
                  : Math.round(moonPhase.illumination)}
                % sáng
              </span>
            </div>
          </div>

          {/* Compact 3-chip Ephemeris & Almanac Strip */}
          <div className="mt-3 grid grid-cols-3 gap-2 pt-2.5 border-t border-hairline">
            <div className="clay-subtle rounded-xl px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wide text-ink-secondary">
                Tuổi trăng
              </div>
              <div className="num-tabular mt-0.5 text-[12px] font-extrabold text-ink-primary">
                {moonPhase.ageDays.toFixed(1)} ngày
              </div>
            </div>

            <div className="clay-subtle rounded-xl px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wide text-ink-secondary">
                Trực ngày
              </div>
              <div className="font-serif-vn mt-0.5 truncate text-[12px] font-semibold text-ink-primary">
                {almanac.truc.name}{' '}
                <span className="font-sans text-[10px] font-semibold text-ink-secondary">
                  ({almanac.truc.rating})
                </span>
              </div>
            </div>

            <div className="clay-subtle rounded-xl px-2.5 py-1.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wide text-ink-secondary">
                Nhị thập bát tú
              </div>
              <div className="font-serif-vn mt-0.5 truncate text-[12px] font-semibold text-ink-primary">
                Sao {almanac.saoNhiThapBatTu.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
});
