import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  analyzeFiveElements,
  getDailyAlmanac,
  getHourChiIndexFromClockHour,
  getMoonPhase,
  getSolarTermInfo,
  jdFromDate,
  jdToDate,
  toVietnamDateTime,
} from '../engine';
import { VIETNAM_HOLIDAYS } from '../data/vietnamHolidays';
import { AuspiciousHoursTimeline } from '../components/today/AuspiciousHoursTimeline';
import { FiveElementsChart } from '../components/today/FiveElementsChart';
import { QuickAddEventSheet } from '../components/today/QuickAddEventSheet';
import { TodayTasksBlock } from '../components/today/TodayTasksBlock';
import { VietnameseVillageHero } from '../components/today/VietnameseVillageHero';
import {
  doesEventMatchDay,
  formatSolarKey,
  usePersonalEvents,
} from '../hooks/usePersonalEvents';
import { syncWidgetSnapshot } from '../services/nativeBridge';

const SWIPE_OFFSET_THRESHOLD = 52;
const SWIPE_VELOCITY_THRESHOLD = 320;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? 36 : -36,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? -36 : 36,
    opacity: 0,
  }),
};

interface TodayViewProps {
  jumpTarget?: { jd: number; nonce: number } | null;
}

export const TodayView: React.FC<TodayViewProps> = ({ jumpTarget }) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [[dayOffset, direction], setDayState] = useState<[number, number]>([0, 0]);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const { events, showHolidays, addEvent, toggleEventCompleted, removeEvent } =
    usePersonalEvents();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const vnNow = useMemo(() => toVietnamDateTime(now), [now]);
  const todayJd = useMemo(
    () => jdFromDate(vnNow.day, vnNow.month, vnNow.year),
    [vnNow.day, vnNow.month, vnNow.year]
  );

  const targetJd = todayJd + dayOffset;
  const targetSolar = useMemo(() => jdToDate(targetJd), [targetJd]);
  const isToday = dayOffset === 0;

  useEffect(() => {
    if (!jumpTarget) return;
    const nextOffset = jumpTarget.jd - todayJd;
    setDayState(([prev]) => [nextOffset, nextOffset > prev ? 1 : nextOffset < prev ? -1 : 0]);
  }, [jumpTarget, todayJd]);

  const shiftDay = useCallback(
    (delta: number) => {
      setDayState(([prevOffset]) => {
        const nextOffset = prevOffset + delta;
        const nextSolar = jdToDate(todayJd + nextOffset);
        if (nextSolar.year < MIN_SUPPORTED_YEAR || nextSolar.year > MAX_SUPPORTED_YEAR) {
          return [prevOffset, 0];
        }
        return [nextOffset, delta > 0 ? 1 : -1];
      });
    },
    [todayJd]
  );

  const jumpToToday = useCallback(() => {
    setDayState(([prev]) => [0, prev > 0 ? -1 : prev < 0 ? 1 : 0]);
  }, []);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (Math.abs(info.offset.x) < Math.abs(info.offset.y) * 1.15) return;
      if (
        info.offset.x < -SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x < -SWIPE_VELOCITY_THRESHOLD
      ) {
        shiftDay(1);
      } else if (
        info.offset.x > SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x > SWIPE_VELOCITY_THRESHOLD
      ) {
        shiftDay(-1);
      }
    },
    [shiftDay]
  );

  const engineInput = useMemo(
    () =>
      isToday
        ? now
        : {
            year: targetSolar.year,
            month: targetSolar.month,
            day: targetSolar.day,
            hour: 12,
            minute: 0,
          },
    [isToday, now, targetSolar.year, targetSolar.month, targetSolar.day]
  );

  const almanac = useMemo(() => getDailyAlmanac(engineInput), [engineInput]);
  const moonPhase = useMemo(() => getMoonPhase(engineInput), [engineInput]);
  const solarTerm = useMemo(() => getSolarTermInfo(engineInput), [engineInput]);
  const fiveElements = useMemo(() => analyzeFiveElements(engineInput), [engineInput]);

  const activeChiIndex = useMemo(
    () => getHourChiIndexFromClockHour(vnNow.hour),
    [vnNow.hour]
  );

  const solarKey = useMemo(() => formatSolarKey(targetSolar), [targetSolar]);

  const dayEvents = useMemo(() => {
    const pool = showHolidays ? [...events, ...VIETNAM_HOLIDAYS] : events;
    return pool.filter((ev) => doesEventMatchDay(ev, targetSolar, almanac.lunar));
  }, [events, showHolidays, targetSolar, almanac.lunar]);

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  useEffect(() => {
    if (!isToday) return;
    void syncWidgetSnapshot({
      solarDate: `${pad2(almanac.solar.day)}/${pad2(almanac.solar.month)}/${almanac.solar.year}`,
      weekday: almanac.solar.weekdayName,
      lunarDate: `${pad2(almanac.lunar.day)}/${pad2(almanac.lunar.month)}/${almanac.lunar.year}${
        almanac.lunar.isLeapMonth ? ' Nhuận' : ''
      }`,
      canChiDay: almanac.canChi.day.name,
      canChiYear: almanac.canChi.year.name,
      moonPhaseName: moonPhase.phaseName,
      illumination: moonPhase.illumination,
      solarTerm: solarTerm.currentTerm.name,
      dominantElement: fiveElements.dayNapAm.napAmName,
      updatedAt: now.toISOString(),
    });
  }, [isToday, almanac, moonPhase, solarTerm, fiveElements, now]);

  const relativeLabel =
    dayOffset === 0
      ? 'Hôm nay'
      : dayOffset === -1
      ? 'Hôm qua'
      : dayOffset === 1
      ? 'Ngày mai'
      : dayOffset > 0
      ? `+${dayOffset} ngày`
      : `${dayOffset} ngày`;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Compact 3D Day Switcher Strip */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94, y: 2 }}
          transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          onClick={() => shiftDay(-1)}
          aria-label="Ngày hôm qua"
          className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </motion.button>

        <div className="flex items-center gap-2">
          <span className="num-tabular clay-card rounded-full px-3.5 py-1.5 text-[12px] font-extrabold text-ink-primary">
            {relativeLabel} · {pad2(targetSolar.day)}/{pad2(targetSolar.month)}/{targetSolar.year}
          </span>

          {!isToday && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={jumpToToday}
              className="clay-button-leaf inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 text-[11.5px] font-bold"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Hôm nay</span>
            </motion.button>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94, y: 2 }}
          transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          onClick={() => shiftDay(1)}
          aria-label="Ngày mai"
          className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </motion.button>
      </div>

      {/* Swipeable 3D Bento Content Stack */}
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={targetJd}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.16}
          onDragEnd={handleDragEnd}
          className="flex flex-col gap-3.5 touch-pan-y"
        >
          {/* 1. Hero 3D Diorama: Mái Ngói Đỏ & Lá Chuối Xanh */}
          <VietnameseVillageHero almanac={almanac} moonPhase={moonPhase} />

          {/* 2. Bento Row 1 – Thanh Thời gian Giờ Hoàng Đạo 3D */}
          <AuspiciousHoursTimeline
            hours={almanac.hours}
            isToday={isToday}
            currentHour={vnNow.hour}
            currentMinute={vnNow.minute}
            activeChiIndex={activeChiIndex}
            delay={0.04}
          />

          {/* 3. Bento Row 2 – Biểu đồ Ngũ Hành 3D & Tiết Khí */}
          <FiveElementsChart
            fiveElements={fiveElements}
            solarTerm={solarTerm}
            delay={0.08}
          />

          {/* 4. Bento Row 3 – Việc hôm nay */}
          <TodayTasksBlock
            events={dayEvents}
            solarKey={solarKey}
            isToday={isToday}
            solarLabel={`${pad2(targetSolar.day)}/${pad2(targetSolar.month)}`}
            onToggleComplete={(id) => toggleEventCompleted(id, solarKey)}
            onRemove={removeEvent}
            onOpenQuickAdd={() => setQuickAddOpen(true)}
            delay={0.12}
          />
        </motion.div>
      </AnimatePresence>

      <QuickAddEventSheet
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onCreate={addEvent}
        solarDate={targetSolar}
        lunarDate={almanac.lunar}
      />
    </div>
  );
};
