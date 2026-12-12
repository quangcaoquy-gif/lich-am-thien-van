import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarSearch,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plus,
} from 'lucide-react';
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  convertSolarToLunar,
  getDailyAlmanac,
  getMoonPhase,
  getSolarMonthDays,
  getSolarTermInfo,
  jdFromDate,
  jdToDate,
  toVietnamDateTime,
} from '../engine';
import { VIETNAM_HOLIDAYS } from '../data/vietnamHolidays';
import { MoonPhaseVisual } from '../components/astronomy/MoonPhaseVisual';
import { DateConverterModal } from '../components/calendar/DateConverterModal';
import { QuickAddEventSheet } from '../components/today/QuickAddEventSheet';
import { BentoCard } from '../components/ui/BentoCard';
import { doesEventMatchDay, usePersonalEvents } from '../hooks/usePersonalEvents';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

interface CalendarCell {
  jd: number;
  day: number;
  month: number;
  year: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  isSoc: boolean;
  isRam: boolean;
  hasEvent: boolean;
}

interface CalendarViewProps {
  onNavigateToDay?: (jd: number) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onNavigateToDay }) => {
  const vnToday = useMemo(() => toVietnamDateTime(new Date()), []);
  const todayJd = useMemo(
    () => jdFromDate(vnToday.day, vnToday.month, vnToday.year),
    [vnToday.day, vnToday.month, vnToday.year]
  );

  const [viewYear, setViewYear] = useState<number>(vnToday.year);
  const [viewMonth, setViewMonth] = useState<number>(vnToday.month);
  const [selectedJd, setSelectedJd] = useState<number>(todayJd);
  const [converterOpen, setConverterOpen] = useState<boolean>(false);
  const [quickAddOpen, setQuickAddOpen] = useState<boolean>(false);

  const { events, showHolidays, addEvent } = usePersonalEvents();

  const allTrackableEvents = useMemo(
    () => (showHolidays ? [...events, ...VIETNAM_HOLIDAYS] : events),
    [events, showHolidays]
  );

  const { cells, lunarMonthRangeLabel } = useMemo(() => {
    const firstJd = jdFromDate(1, viewMonth, viewYear);
    const jsWeekday = (firstJd + 1) % 7;
    const leadingDays = jsWeekday === 0 ? 6 : jsWeekday - 1;

    const daysInMonth = getSolarMonthDays(viewMonth, viewYear);
    const totalCells = leadingDays + daysInMonth > 35 ? 42 : 35;
    const startJd = firstJd - leadingDays;

    const built: CalendarCell[] = [];
    const lunarMonthsInView = new Set<string>();

    for (let i = 0; i < totalCells; i++) {
      const jd = startJd + i;
      const s = jdToDate(jd);
      const isCurrentMonth = s.year === viewYear && s.month === viewMonth;

      const safeYear = Math.min(MAX_SUPPORTED_YEAR, Math.max(MIN_SUPPORTED_YEAR, s.year));
      const l = convertSolarToLunar(s.day, s.month, safeYear);
      if (isCurrentMonth) {
        lunarMonthsInView.add(`${l.month}${l.isLeapMonth ? 'N' : ''}`);
      }

      const hasEvent = allTrackableEvents.some((ev) => doesEventMatchDay(ev, s, l));

      built.push({
        jd,
        day: s.day,
        month: s.month,
        year: s.year,
        isCurrentMonth,
        isToday: jd === todayJd,
        lunarDay: l.day,
        lunarMonth: l.month,
        lunarYear: l.year,
        isLeapMonth: l.isLeapMonth,
        isSoc: l.day === 1,
        isRam: l.day === 15,
        hasEvent,
      });
    }

    const monthsArr = Array.from(lunarMonthsInView);
    const label =
      monthsArr.length > 1
        ? `Tháng ${monthsArr[0]}–${monthsArr[monthsArr.length - 1]} ÂL`
        : `Tháng ${monthsArr[0] ?? ''} ÂL`;

    return { cells: built, lunarMonthRangeLabel: label };
  }, [viewYear, viewMonth, todayJd, allTrackableEvents]);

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
    setSelectedJd(jdFromDate(1, nextM, nextY));
  };

  const jumpToJd = (jd: number) => {
    const s = jdToDate(jd);
    if (s.year < MIN_SUPPORTED_YEAR || s.year > MAX_SUPPORTED_YEAR) return;
    setViewYear(s.year);
    setViewMonth(s.month);
    setSelectedJd(jd);
  };

  const selectedSolar = useMemo(() => jdToDate(selectedJd), [selectedJd]);
  const selectedEngineInput = useMemo(
    () => ({
      year: selectedSolar.year,
      month: selectedSolar.month,
      day: selectedSolar.day,
      hour: 12,
      minute: 0,
    }),
    [selectedSolar.year, selectedSolar.month, selectedSolar.day]
  );

  const selectedAlmanac = useMemo(
    () => getDailyAlmanac(selectedEngineInput),
    [selectedEngineInput]
  );
  const selectedMoon = useMemo(() => getMoonPhase(selectedEngineInput), [selectedEngineInput]);
  const selectedTerm = useMemo(
    () => getSolarTermInfo(selectedEngineInput),
    [selectedEngineInput]
  );
  const selectedDayEvents = useMemo(
    () =>
      allTrackableEvents.filter((ev) =>
        doesEventMatchDay(ev, selectedSolar, selectedAlmanac.lunar)
      ),
    [allTrackableEvents, selectedSolar, selectedAlmanac.lunar]
  );

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Month Navigator & Warm 3D Grid */}
      <BentoCard delay={0} className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="min-w-0">
            <h2 className="num-tabular text-[19px] font-extrabold tracking-tight text-ink-primary">
              Tháng {viewMonth}, {viewYear}
            </h2>
            <p className="font-serif-vn italic text-[11.5px] font-medium text-ink-secondary">
              {lunarMonthRangeLabel}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => setConverterOpen(true)}
              title="Đổi ngày nhanh Dương ↔ Âm"
              className="clay-button inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-[11.5px] font-bold text-ink-primary"
            >
              <CalendarSearch className="h-3.5 w-3.5 text-terracotta" />
              <span>Đổi ngày</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => jumpToJd(todayJd)}
              className="clay-button min-h-[44px] rounded-full px-3 text-[11.5px] font-bold text-ink-primary"
            >
              Hôm nay
            </motion.button>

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

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map((wd, idx) => (
            <div
              key={wd}
              className={`py-1 text-center text-[11px] font-extrabold ${
                idx >= 5 ? 'text-[#B83B24] dark:text-[#F28B74]' : 'text-ink-secondary/85'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Borderless Dual Solar-Lunar Grid */}
        <div className="grid grid-cols-7 gap-y-1 gap-x-0.5">
          {cells.map((cell) => {
            const isSelected = cell.jd === selectedJd;
            const lunarLabel = cell.isSoc
              ? `${cell.lunarDay}/${cell.lunarMonth}${cell.isLeapMonth ? 'N' : ''}`
              : `${cell.lunarDay}`;

            return (
              <button
                key={cell.jd}
                type="button"
                onClick={() => {
                  if (!cell.isCurrentMonth) {
                    setViewYear(cell.year);
                    setViewMonth(cell.month);
                  }
                  setSelectedJd(cell.jd);
                }}
                className={`relative flex min-h-[50px] flex-col items-center justify-center rounded-2xl py-2 transition-opacity ${
                  !cell.isCurrentMonth ? 'opacity-30 hover:opacity-65' : ''
                }`}
              >
                {/* Animated Terracotta 3D Pill for selected date */}
                {isSelected && (
                  <motion.div
                    layoutId="calendar-selected-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 28 }}
                    className="clay-button-terracotta absolute inset-0.5 rounded-[18px]"
                  />
                )}

                {/* Banana Leaf Ring for Today when not selected */}
                {!isSelected && cell.isToday && (
                  <div className="absolute inset-0.5 rounded-[18px] border-2 border-leaf/45 bg-leaf/10" />
                )}

                <span
                  className={`relative z-10 num-tabular text-[14.5px] font-extrabold leading-none ${
                    isSelected
                      ? 'text-[#FFFDF8]'
                      : cell.isToday
                      ? 'text-[#235937] dark:text-[#72C763]'
                      : 'text-ink-primary'
                  }`}
                >
                  {cell.day}
                </span>

                <span
                  className={`relative z-10 num-tabular mt-1 text-[10px] leading-none ${
                    isSelected
                      ? 'font-bold text-[#FFFDF8]/90'
                      : cell.isSoc
                      ? 'font-serif-vn font-bold text-[#B83B24] dark:text-[#FFE6A7]'
                      : 'font-semibold text-ink-secondary'
                  }`}
                >
                  {lunarLabel}
                </span>

                {/* Indicator beads: Rằm (warm amber) & Event (banana leaf) */}
                <div className="relative z-10 mt-1 flex h-1.5 items-center justify-center gap-1">
                  {cell.isRam && (
                    <span
                      title="Ngày Rằm (15 Âm lịch)"
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-[#FFE6A7]' : 'bg-[#F2A93B]'
                      }`}
                    />
                  )}
                  {cell.hasEvent && (
                    <span
                      title="Có sự kiện"
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-[#FFFDF8]' : 'bg-leaf'
                      }`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Minimal Legend */}
        <div className="mt-3.5 pt-3 border-t border-hairline flex items-center justify-between text-[11px] font-semibold text-ink-secondary">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="font-serif-vn font-bold text-[#B83B24] dark:text-[#FFE6A7]">
                1/12
              </span>
              Mùng 1 ÂL
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F2A93B]" />
              Rằm (15 ÂL)
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-leaf" />
            Sự kiện
          </span>
        </div>
      </BentoCard>

      {/* Bottom Sheet chi tiết ngày */}
      <AnimatePresence mode="wait">
        <motion.section
          key={selectedJd}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="clay-card rounded-[28px] px-5 pt-3 pb-5"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ink-secondary/25" />

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#B83B24] dark:text-[#FFE6A7]">
                  {selectedAlmanac.solar.weekdayName}
                </span>
                <span className="text-ink-secondary/40">•</span>
                <span className="num-tabular text-[12px] font-bold text-ink-primary">
                  {pad2(selectedSolar.day)}/{pad2(selectedSolar.month)}/{selectedSolar.year}
                </span>
              </div>

              <div className="font-serif-vn mt-1 flex flex-wrap items-baseline gap-2">
                <span className="num-tabular text-[19px] font-bold tracking-tight text-ink-primary">
                  {selectedAlmanac.lunar.day} Tháng {selectedAlmanac.lunar.month}
                  {selectedAlmanac.lunar.isLeapMonth ? ' Nhuận' : ''} ÂL
                </span>
                <span className="text-[12.5px] font-medium italic text-ink-secondary">
                  {selectedAlmanac.canChi.year.name}
                </span>
              </div>

              <p className="font-serif-vn mt-1 text-[12.5px] text-ink-secondary">
                Ngày{' '}
                <span className="font-semibold text-ink-primary">
                  {selectedAlmanac.canChi.day.name}
                </span>
                {' · '}
                Tháng {selectedAlmanac.canChi.month.name}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-ink-secondary">
                <span className="font-serif-vn inline-flex items-center gap-1 rounded-full clay-subtle px-2.5 py-1 text-ink-primary">
                  <Compass className="h-3.5 w-3.5 text-leaf" />
                  Tiết {selectedTerm.currentTerm.name}
                </span>
                <span className="rounded-full clay-subtle px-2.5 py-1">
                  Trực {selectedAlmanac.truc.name} · Sao {selectedAlmanac.saoNhiThapBatTu.name}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <MoonPhaseVisual
                phaseAngle={selectedMoon.phaseAngle}
                illumination={selectedMoon.illumination}
                phaseName={selectedMoon.phaseName}
                size={64}
                showCaption={false}
              />
              <span className="num-tabular mt-1 text-[10.5px] font-bold text-ink-secondary">
                {Math.round(selectedMoon.illumination)}% sáng
              </span>
            </div>
          </div>

          {selectedDayEvents.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 pt-3 border-t border-hairline">
              {selectedDayEvents.map((ev) => (
                <span
                  key={ev.id}
                  className="inline-flex items-center gap-1.5 rounded-full clay-subtle px-2.5 py-1 text-[11px] font-bold text-ink-primary"
                >
                  <span className="h-2 w-2 rounded-full bg-leaf" />
                  {ev.title}
                </span>
              ))}
            </div>
          )}

          {/* 3D Sheet Actions */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => onNavigateToDay?.(selectedJd)}
              className="clay-button-terracotta flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl py-2.5 text-[13px] font-extrabold"
            >
              <span>Đi tới ngày này</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96, y: 2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              onClick={() => setQuickAddOpen(true)}
              className="clay-button flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl py-2.5 text-[13px] font-extrabold text-ink-primary"
            >
              <Plus className="h-4 w-4 text-leaf" />
              <span>Thêm sự kiện</span>
            </motion.button>
          </div>
        </motion.section>
      </AnimatePresence>

      <DateConverterModal
        open={converterOpen}
        onClose={() => setConverterOpen(false)}
        initialSolar={selectedSolar}
        onJumpToJd={jumpToJd}
      />

      <QuickAddEventSheet
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onCreate={addEvent}
        solarDate={selectedSolar}
        lunarDate={selectedAlmanac.lunar}
      />
    </div>
  );
};
