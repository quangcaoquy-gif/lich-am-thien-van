import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Moon, Repeat, X } from 'lucide-react';
import type { LunarDate } from '../../engine';
import { NGU_HANH_LIST, type NguHanhKey } from '../../theme/elements';
import {
  EVENT_CATEGORIES,
  type CreatePersonalEventInput,
  type EventCalendarType,
  type EventCategory,
} from '../../types/events';

interface QuickAddEventSheetProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreatePersonalEventInput) => void;
  solarDate: { day: number; month: number; year: number };
  lunarDate: LunarDate;
  editableDate?: boolean;
  heading?: string;
}

export const QuickAddEventSheet: React.FC<QuickAddEventSheetProps> = ({
  open,
  onClose,
  onCreate,
  solarDate,
  lunarDate,
  editableDate = false,
  heading = 'Thêm nhanh sự kiện',
}) => {
  const [title, setTitle] = useState('');
  const [calendarType, setCalendarType] = useState<EventCalendarType>('lunar');
  const [dayInput, setDayInput] = useState<number>(lunarDate.day);
  const [monthInput, setMonthInput] = useState<number>(lunarDate.month);
  const [yearInput, setYearInput] = useState<number>(lunarDate.year);
  const [isLeapInput, setIsLeapInput] = useState<boolean>(lunarDate.isLeapMonth);
  const [repeatYearly, setRepeatYearly] = useState(false);
  const [repeatMonthlyLunar, setRepeatMonthlyLunar] = useState(false);
  const [category, setCategory] = useState<EventCategory>('family');
  const [accent, setAccent] = useState<NguHanhKey>('moc');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setNote('');
    setCalendarType('lunar');
    setDayInput(lunarDate.day);
    setMonthInput(lunarDate.month);
    setYearInput(lunarDate.year);
    setIsLeapInput(lunarDate.isLeapMonth);
    setRepeatYearly(false);
    setRepeatMonthlyLunar(false);
    setCategory('family');
    setAccent('moc');
  }, [open, lunarDate.day, lunarDate.month, lunarDate.year, lunarDate.isLeapMonth]);

  const switchCalendarType = (nextType: EventCalendarType) => {
    setCalendarType(nextType);
    if (nextType === 'lunar') {
      setDayInput(lunarDate.day);
      setMonthInput(lunarDate.month);
      setYearInput(lunarDate.year);
      setIsLeapInput(lunarDate.isLeapMonth);
    } else {
      setDayInput(solarDate.day);
      setMonthInput(solarDate.month);
      setYearInput(solarDate.year);
      setIsLeapInput(false);
      setRepeatMonthlyLunar(false);
    }
  };

  const handleCategoryChange = (catId: EventCategory) => {
    setCategory(catId);
    const meta = EVENT_CATEGORIES.find((c) => c.id === catId);
    if (meta) setAccent(meta.accent);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const safeDay = Math.max(1, Math.min(31, Number(dayInput) || 1));
    const safeMonth = Math.max(1, Math.min(12, Number(monthInput) || 1));
    const safeYear = Math.max(1900, Math.min(2100, Number(yearInput) || 2026));

    onCreate({
      title: trimmed,
      calendarType,
      day: editableDate
        ? safeDay
        : calendarType === 'lunar'
        ? lunarDate.day
        : solarDate.day,
      month: editableDate
        ? safeMonth
        : calendarType === 'lunar'
        ? lunarDate.month
        : solarDate.month,
      year: editableDate
        ? safeYear
        : calendarType === 'lunar'
        ? lunarDate.year
        : solarDate.year,
      isLeapMonth: calendarType === 'lunar' ? (editableDate ? isLeapInput : lunarDate.isLeapMonth) : false,
      repeatYearly,
      repeatMonthlyLunar: calendarType === 'lunar' ? repeatMonthlyLunar : false,
      category,
      accent,
      note,
    });
    onClose();
  };

  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onPointerDownCapture={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2D1E17]/40 dark:bg-black/55 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="clay-card relative z-10 w-full max-w-[430px] rounded-t-[30px] rounded-b-none px-5 pt-3 pb-safe shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ink-secondary/25" />

            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-extrabold tracking-tight text-ink-primary">
                {heading}
              </h3>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Đóng"
                className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5 pb-4">
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tên sự kiện hoặc việc cần làm..."
                className="w-full rounded-2xl border border-hairline bg-[var(--bg-card-subtle)] px-4 py-3 text-[14px] font-bold text-ink-primary placeholder:text-ink-secondary/70 focus:border-terracotta focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => switchCalendarType('lunar')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2 text-[12.5px] font-extrabold transition-all ${
                    calendarType === 'lunar'
                      ? 'clay-button-terracotta'
                      : 'clay-subtle text-ink-secondary'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span className="num-tabular">
                    Âm {pad(editableDate ? dayInput : lunarDate.day)}/
                    {pad(editableDate ? monthInput : lunarDate.month)}
                    {(editableDate ? isLeapInput : lunarDate.isLeapMonth) ? ' N' : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCalendarType('solar');
                    setRepeatMonthlyLunar(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2 text-[12.5px] font-extrabold transition-all ${
                    calendarType === 'solar'
                      ? 'clay-button-leaf'
                      : 'clay-subtle text-ink-secondary'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="num-tabular">
                    Dương {pad(editableDate ? dayInput : solarDate.day)}/
                    {pad(editableDate ? monthInput : solarDate.month)}
                  </span>
                </button>
              </div>

              {editableDate && (
                <div className="grid grid-cols-3 gap-2 rounded-2xl clay-subtle p-2.5">
                  <label className="flex flex-col gap-1 text-[10.5px] font-bold text-ink-secondary">
                    Ngày
                    <input
                      type="number"
                      min={1}
                      max={calendarType === 'lunar' ? 30 : 31}
                      value={dayInput}
                      onChange={(e) => setDayInput(Number(e.target.value))}
                      className="num-tabular rounded-xl border border-hairline bg-[var(--bg-card)] px-2.5 py-2 text-[13.5px] font-extrabold text-ink-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10.5px] font-bold text-ink-secondary">
                    Tháng
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={monthInput}
                      onChange={(e) => setMonthInput(Number(e.target.value))}
                      className="num-tabular rounded-xl border border-hairline bg-[var(--bg-card)] px-2.5 py-2 text-[13.5px] font-extrabold text-ink-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10.5px] font-bold text-ink-secondary">
                    Năm
                    <input
                      type="number"
                      min={1900}
                      max={2100}
                      value={yearInput}
                      onChange={(e) => setYearInput(Number(e.target.value))}
                      className="num-tabular rounded-xl border border-hairline bg-[var(--bg-card)] px-2.5 py-2 text-[13.5px] font-extrabold text-ink-primary focus:outline-none"
                    />
                  </label>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {EVENT_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`min-h-[40px] rounded-full px-3.5 py-1 text-[12px] font-bold transition-colors ${
                        active
                          ? 'bg-[#D95338]/14 text-[#B83B24] border border-[#D95338]/35 dark:text-[#FFE6A7] dark:border-[#FFE6A7]/35'
                          : 'clay-subtle text-ink-secondary'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl clay-subtle px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRepeatYearly((v) => !v)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                      repeatYearly
                        ? 'bg-leaf/18 text-[#235937] dark:text-[#72C763]'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    <span>{calendarType === 'lunar' ? 'Hằng năm ÂL' : 'Hằng năm'}</span>
                  </button>

                  {calendarType === 'lunar' && (
                    <button
                      type="button"
                      onClick={() => setRepeatMonthlyLunar((v) => !v)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                        repeatMonthlyLunar
                          ? 'bg-[#F2A93B]/20 text-[#9A5D0A] dark:text-[#FFE6A7]'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      <span>Hằng tháng ÂL</span>
                    </button>
                  )}

                  {editableDate && calendarType === 'lunar' && !repeatYearly && (
                    <button
                      type="button"
                      onClick={() => setIsLeapInput((v) => !v)}
                      className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                        isLeapInput
                          ? 'bg-[#3F7EB3]/16 text-[#2F6390] dark:text-[#93C5FD]'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      <span>Nhuận</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {NGU_HANH_LIST.map((el) => (
                    <button
                      key={el.key}
                      type="button"
                      aria-label={`Màu ${el.name}`}
                      onClick={() => setAccent(el.key)}
                      className={`h-6 w-6 rounded-full transition-transform ${
                        accent === el.key ? 'scale-110 ring-2 ring-offset-2 ring-current' : 'opacity-65'
                      }`}
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${el.highlightHex}, ${el.hex})`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú ngắn (tùy chọn)"
                className="w-full rounded-2xl border border-hairline bg-[var(--bg-card-subtle)] px-3.5 py-2.5 text-[12.5px] font-medium text-ink-primary placeholder:text-ink-secondary/65 focus:border-terracotta focus:outline-none"
              />

              <motion.button
                type="submit"
                whileTap={{ scale: 0.97, y: 2 }}
                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                disabled={!title.trim()}
                className="clay-button-terracotta mt-1 min-h-[48px] w-full rounded-2xl py-3 text-[14px] font-extrabold disabled:opacity-40"
              >
                Lưu sự kiện
              </motion.button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
