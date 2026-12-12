import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { BentoCard } from '../ui/BentoCard';
import type { LunarHourInfo } from '../../engine';

interface AuspiciousHoursTimelineProps {
  hours: LunarHourInfo[];
  isToday: boolean;
  currentHour: number;
  currentMinute: number;
  activeChiIndex: number;
  delay?: number;
}

function shortRange(chi: LunarHourInfo): string {
  const s = chi.startHour < 10 ? `0${chi.startHour}` : `${chi.startHour}`;
  const e = chi.endHour < 10 ? `0${chi.endHour}` : `${chi.endHour}`;
  return `${s}–${e}h`;
}

function computeSlotProgress(chiIndex: number, hour: number, minute: number): number {
  const totalMinutes = hour * 60 + minute;
  if (chiIndex === 0) {
    const elapsed = hour === 23 ? totalMinutes - 23 * 60 : totalMinutes + 60;
    return Math.min(1, Math.max(0, elapsed / 120));
  }
  const startMin = (chiIndex * 2 - 1) * 60;
  return Math.min(1, Math.max(0, (totalMinutes - startMin) / 120));
}

/** 3D Warm Amber Sun/Star Icon for Hoang Dao slots */
const HoangDaoStar3D: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
    <defs>
      <radialGradient id={active ? 'sun3d-active' : 'sun3d-idle'} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFF7D6" />
        <stop offset="50%" stopColor="#F5BD52" />
        <stop offset="100%" stopColor="#D68618" />
      </radialGradient>
    </defs>
    {/* Subtle warm rays */}
    <circle cx="10" cy="10" r="8.5" fill="#F2A93B" fillOpacity={active ? 0.28 : 0.18} />
    <circle
      cx="10"
      cy="10"
      r="5.6"
      fill={`url(#${active ? 'sun3d-active' : 'sun3d-idle'})`}
      stroke="#FFFDF8"
      strokeOpacity={0.7}
      strokeWidth={0.8}
    />
    <ellipse cx="8.2" cy="8" rx="1.6" ry="1" fill="#FFFFFF" fillOpacity={0.65} />
  </svg>
);

export const AuspiciousHoursTimeline: React.FC<AuspiciousHoursTimelineProps> = React.memo(({
  hours,
  isToday,
  currentHour,
  currentMinute,
  activeChiIndex,
  delay = 0.05,
}) => {
  const [selectedChi, setSelectedChi] = useState<number>(() =>
    isToday ? activeChiIndex : hours.find((h) => h.isHoangDao)?.chiIndex ?? 0
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedChi(isToday ? activeChiIndex : hours.find((h) => h.isHoangDao)?.chiIndex ?? 0);
  }, [isToday, activeChiIndex, hours]);

  useEffect(() => {
    if (!isToday || !scrollRef.current) return;
    const activeEl = scrollRef.current.querySelector<HTMLElement>(
      `[data-chi="${activeChiIndex}"]`
    );
    if (activeEl) {
      const container = scrollRef.current;
      const targetLeft =
        activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [isToday, activeChiIndex]);

  const selectedHour = useMemo(
    () => hours.find((h) => h.chiIndex === selectedChi) ?? hours[0],
    [hours, selectedChi]
  );

  const currentTimeStr = `${currentHour < 10 ? `0${currentHour}` : currentHour}:${
    currentMinute < 10 ? `0${currentMinute}` : currentMinute
  }`;

  return (
    <BentoCard delay={delay} className="p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#F2A93B]/18 text-[#C77D16] dark:text-[#FFE6A7]">
            <Clock className="h-4 w-4" />
          </span>
          <h2 className="text-[14.5px] font-extrabold tracking-tight text-ink-primary">
            12 Giờ Hoàng Đạo
          </h2>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-secondary">
          {isToday && (
            <span className="num-tabular inline-flex items-center gap-1.5 rounded-full clay-subtle px-2.5 py-1 text-ink-primary">
              <span className="h-2 w-2 rounded-full bg-leaf animate-pulse" />
              {currentTimeStr}
            </span>
          )}
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <HoangDaoStar3D />
            <span>Hoàng đạo</span>
          </span>
        </div>
      </div>

      {/* Horizontal 3D Clay Hourly Strip */}
      <div
        ref={scrollRef}
        onPointerDownCapture={(e) => e.stopPropagation()}
        onTouchStartCapture={(e) => e.stopPropagation()}
        className="mt-3 flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-2 pt-3"
      >
        {hours.map((slot) => {
          const isSelected = slot.chiIndex === selectedChi;
          const isLive = isToday && slot.chiIndex === activeChiIndex;
          const liveProgress = isLive
            ? computeSlotProgress(slot.chiIndex, currentHour, currentMinute)
            : 0;

          const tileClass = isLive
            ? 'clay-button-terracotta'
            : isSelected
            ? 'clay-button-leaf'
            : 'clay-button';

          return (
            <motion.button
              key={slot.chiIndex}
              type="button"
              data-chi={slot.chiIndex}
              whileTap={{ scale: 0.94, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => setSelectedChi(slot.chiIndex)}
              aria-pressed={isSelected}
              className={`relative flex w-[74px] min-h-[86px] shrink-0 flex-col items-center justify-center rounded-[22px] px-2 py-2.5 text-center ${tileClass}`}
            >
              {/* Gently bobbing LIVE pill */}
              {isLive && (
                <motion.span
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-2.5 rounded-full border border-[#FFFDF8]/70 bg-[#FFE6A7] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#8C2B17] shadow-sm"
                >
                  HIỆN TẠI
                </motion.span>
              )}

              <span
                className={`num-tabular text-[10.5px] font-bold ${
                  isLive || isSelected ? 'text-white/90' : 'text-ink-secondary'
                }`}
              >
                {shortRange(slot)}
              </span>

              <span className="font-serif-vn mt-0.5 text-[14.5px] font-bold tracking-tight">
                {slot.chiName}
              </span>

              {/* 3D Amber Sun/Star for Hoang Dao, soft neutral pebble for Hac Dao */}
              <div className="mt-1.5 flex h-4 items-center justify-center">
                {slot.isHoangDao ? (
                  <HoangDaoStar3D active={isLive || isSelected} />
                ) : (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLive || isSelected ? 'bg-white/45' : 'bg-ink-secondary/28'
                    }`}
                  />
                )}
              </div>

              {/* Proportional live time bar inside active slot */}
              {isLive && (
                <div className="mt-1.5 h-[3.5px] w-full overflow-hidden rounded-full bg-black/20">
                  <div
                    className="h-full rounded-full bg-[#FFE6A7]"
                    style={{ width: `${Math.round(liveProgress * 100)}%` }}
                  />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Interactive 2-Row Detail Panel (zero truncation, always full text) */}
      <AnimatePresence mode="wait">
        {selectedHour && (
          <motion.div
            key={selectedHour.chiIndex}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="mt-2 flex flex-col gap-1.5 rounded-2xl clay-subtle px-3.5 py-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                {selectedHour.isHoangDao ? (
                  <HoangDaoStar3D />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full bg-ink-secondary/40" />
                )}
                <span className="font-serif-vn font-bold text-ink-primary">
                  Giờ {selectedHour.chiName}
                </span>
                <span className="text-ink-secondary">•</span>
                <span className="num-tabular font-bold text-ink-primary">
                  {selectedHour.timeRange.replace('-', ' – ')}
                </span>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  selectedHour.isHoangDao
                    ? 'bg-[#F2A93B]/20 text-[#9A5D0A] dark:text-[#FFE6A7]'
                    : 'bg-black/5 text-ink-secondary dark:bg-white/10'
                }`}
              >
                {selectedHour.type} • {selectedHour.guardianStar}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink-secondary">
              <span>
                Can Chi giờ:{' '}
                <strong className="font-serif-vn font-semibold text-ink-primary">
                  {selectedHour.canChi}
                </strong>
              </span>
              <span>
                {selectedHour.isHoangDao
                  ? 'Khung giờ thuận lợi triển khai công việc'
                  : 'Phù hợp việc thường nhật, giữ nhịp ổn định'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </BentoCard>
  );
});
