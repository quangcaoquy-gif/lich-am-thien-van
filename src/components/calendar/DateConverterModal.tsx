import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, CalendarSearch, X } from 'lucide-react';
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  convertLunarToSolar,
  convertSolarToLunar,
  getCanChiDay,
  getCanChiMonth,
  getCanChiYear,
  getLunarLeapMonth,
  getSolarMonthDays,
  jdFromDate,
} from '../../engine';

interface DateConverterModalProps {
  open: boolean;
  onClose: () => void;
  initialSolar: { day: number; month: number; year: number };
  onJumpToJd: (jd: number) => void;
}

export const DateConverterModal: React.FC<DateConverterModalProps> = ({
  open,
  onClose,
  initialSolar,
  onJumpToJd,
}) => {
  const [direction, setDirection] = useState<'s2l' | 'l2s'>('s2l');
  const [day, setDay] = useState<number>(initialSolar.day);
  const [month, setMonth] = useState<number>(initialSolar.month);
  const [year, setYear] = useState<number>(initialSolar.year);
  const [isLeapMonth, setIsLeapMonth] = useState<boolean>(false);

  const conversion = useMemo(() => {
    try {
      if (year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
        return { error: `Chỉ hỗ trợ năm từ ${MIN_SUPPORTED_YEAR} đến ${MAX_SUPPORTED_YEAR}.` };
      }
      if (month < 1 || month > 12) {
        return { error: 'Tháng phải nằm trong khoảng 1–12.' };
      }

      if (direction === 's2l') {
        const maxD = getSolarMonthDays(month, year);
        if (day < 1 || day > maxD) {
          return { error: `Tháng ${month}/${year} chỉ có tối đa ${maxD} ngày.` };
        }
        const lunar = convertSolarToLunar(day, month, year);
        const jd = jdFromDate(day, month, year);
        return {
          jd,
          primaryLabel: `${lunar.day}/${lunar.month}/${lunar.year}${
            lunar.isLeapMonth ? ' (Nhuận)' : ''
          } Âm lịch`,
          secondaryLabel: `Ngày ${getCanChiDay(jd).name} · Tháng ${
            getCanChiMonth(lunar.year, lunar.month).name
          } · Năm ${getCanChiYear(lunar.year).name}`,
        };
      }

      if (day < 1 || day > 30) {
        return { error: 'Ngày Âm lịch phải nằm trong khoảng 1–30.' };
      }
      const leapOfYear = getLunarLeapMonth(year);
      if (isLeapMonth && leapOfYear !== month) {
        return {
          error: leapOfYear
            ? `Năm ${year} chỉ nhuận tháng ${leapOfYear}, không nhuận tháng ${month}.`
            : `Năm ${year} không có tháng nhuận.`,
        };
      }
      const solar = convertLunarToSolar(day, month, year, isLeapMonth);
      return {
        jd: solar.jd,
        primaryLabel: `${solar.day}/${solar.month}/${solar.year} Dương lịch`,
        secondaryLabel: `Ngày ${getCanChiDay(solar.jd).name} · Tháng ${
          getCanChiMonth(year, month).name
        } · Năm ${getCanChiYear(year).name}`,
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Ngày không hợp lệ.',
      };
    }
  }, [direction, day, month, year, isLeapMonth]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onPointerDownCapture={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2D1E17]/40 dark:bg-black/55 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="clay-card relative z-10 w-full max-w-[385px] rounded-[28px] p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarSearch className="h-4 w-4 text-terracotta" />
                <h3 className="text-[16px] font-extrabold text-ink-primary">
                  Đổi ngày nhanh (1900–2100)
                </h3>
              </div>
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

            <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-2xl clay-subtle p-1.5">
              <button
                type="button"
                onClick={() => {
                  setDirection('s2l');
                  setIsLeapMonth(false);
                }}
                className={`min-h-[44px] rounded-xl text-[12.5px] font-bold transition-all ${
                  direction === 's2l'
                    ? 'clay-button-terracotta'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Dương → Âm
              </button>
              <button
                type="button"
                onClick={() => setDirection('l2s')}
                className={`min-h-[44px] rounded-xl text-[12.5px] font-bold transition-all ${
                  direction === 'l2s'
                    ? 'clay-button-terracotta'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Âm → Dương
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-secondary">
                Ngày
                <input
                  type="number"
                  min={1}
                  max={direction === 'l2s' ? 30 : 31}
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="num-tabular rounded-2xl border border-hairline bg-[var(--bg-card-subtle)] px-3 py-2.5 text-[14.5px] font-extrabold text-ink-primary focus:border-terracotta focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-secondary">
                Tháng
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="num-tabular rounded-2xl border border-hairline bg-[var(--bg-card-subtle)] px-3 py-2.5 text-[14.5px] font-extrabold text-ink-primary focus:border-terracotta focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-secondary">
                Năm
                <input
                  type="number"
                  min={MIN_SUPPORTED_YEAR}
                  max={MAX_SUPPORTED_YEAR}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="num-tabular rounded-2xl border border-hairline bg-[var(--bg-card-subtle)] px-3 py-2.5 text-[14.5px] font-extrabold text-ink-primary focus:border-terracotta focus:outline-none"
                />
              </label>
            </div>

            {direction === 'l2s' && (
              <label className="mt-2.5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-ink-secondary">
                <input
                  type="checkbox"
                  checked={isLeapMonth}
                  onChange={(e) => setIsLeapMonth(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#D95338]"
                />
                <span>Tháng nhuận</span>
              </label>
            )}

            <div className="mt-3.5 rounded-[22px] clay-subtle p-4">
              {'error' in conversion ? (
                <p className="text-[12.5px] font-bold text-terracotta">{conversion.error}</p>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-ink-secondary">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-terracotta" />
                    <span>Kết quả quy đổi (UTC+7)</span>
                  </div>
                  <div className="font-serif-vn num-tabular mt-1.5 text-[17px] font-bold text-[#B83B24] dark:text-[#FFE6A7]">
                    {conversion.primaryLabel}
                  </div>
                  <div className="font-serif-vn mt-1 text-[12px] text-ink-secondary">
                    {conversion.secondaryLabel}
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96, y: 2 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    onClick={() => {
                      onJumpToJd(conversion.jd);
                      onClose();
                    }}
                    className="clay-button-leaf mt-3.5 min-h-[44px] w-full rounded-2xl py-2.5 text-[13px] font-extrabold"
                  >
                    Xem trên lịch tháng
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
