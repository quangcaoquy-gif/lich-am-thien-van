import React from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Trash2 } from 'lucide-react';
import { BentoCard } from '../ui/BentoCard';
import { NGU_HANH_MAP } from '../../theme/elements';
import type { PersonalEvent } from '../../types/events';

interface TodayTasksBlockProps {
  events: PersonalEvent[];
  solarKey: string;
  isToday: boolean;
  solarLabel: string;
  onToggleComplete: (eventId: string) => void;
  onRemove: (eventId: string) => void;
  onOpenQuickAdd: () => void;
  delay?: number;
}

export const TodayTasksBlock: React.FC<TodayTasksBlockProps> = React.memo(({
  events,
  solarKey,
  isToday,
  solarLabel,
  onToggleComplete,
  onRemove,
  onOpenQuickAdd,
  delay = 0.13,
}) => {
  return (
    <BentoCard delay={delay} className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-[14.5px] font-extrabold tracking-tight text-ink-primary">
            {isToday ? 'Việc hôm nay' : `Việc ngày ${solarLabel}`}
          </h2>
          {events.length > 0 && (
            <span className="num-tabular clay-subtle rounded-full px-2.5 py-0.5 text-[11px] font-bold text-ink-secondary">
              {events.length}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95, y: 2 }}
          transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          onClick={onOpenQuickAdd}
          className="clay-button-terracotta inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-extrabold"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Thêm nhanh</span>
        </motion.button>
      </div>

      {events.length === 0 ? (
        <div className="mt-3.5 rounded-[20px] clay-subtle px-4 py-4 text-center">
          <p className="text-[12.5px] font-medium text-ink-secondary">
            Chưa có sự kiện Âm/Dương lịch nào trong ngày này.
          </p>
        </div>
      ) : (
        <ul className="mt-3.5 flex flex-col gap-2.5">
          {events.map((ev) => {
            const done = Boolean(ev.completedDates?.includes(solarKey));
            const meta = NGU_HANH_MAP[ev.accent];
            const dateBadge =
              ev.calendarType === 'lunar'
                ? `${ev.lunarDay}/${ev.lunarMonth} ÂL`
                : `${ev.solarDay}/${ev.solarMonth} DL`;

            return (
              <li
                key={ev.id}
                className="relative flex items-start justify-between gap-2 rounded-[20px] clay-subtle px-3 py-2.5 pl-4"
              >
                {/* 3D Pinned Color Tab on Left Edge */}
                <span
                  aria-hidden="true"
                  className="absolute left-1.5 top-2.5 bottom-2.5 w-1.5 rounded-full"
                  style={{
                    background: `linear-gradient(180deg, ${meta.highlightHex}, ${meta.hex})`,
                    boxShadow: `0 2px 4px ${meta.softBorder}`,
                  }}
                />

                <div className="flex items-start gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(ev.id)}
                    aria-label={done ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}
                    className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                        done
                          ? 'border-transparent text-white shadow-sm'
                          : 'border-ink-secondary/35 bg-[var(--bg-card)] hover:border-terracotta'
                      }`}
                      style={
                        done
                          ? {
                              background: `linear-gradient(180deg, ${meta.highlightHex}, ${meta.hex})`,
                            }
                          : undefined
                      }
                    >
                      {done && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                    </span>
                  </button>

                  <div className="min-w-0 py-1">
                    <p
                      className={`text-[13.5px] font-bold leading-snug transition-opacity ${
                        done ? 'line-through opacity-50 text-ink-secondary' : 'text-ink-primary'
                      }`}
                    >
                      {ev.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-secondary">
                      <span
                        className="num-tabular font-serif-vn inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: meta.softBg,
                          color: meta.hex,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: meta.hex }}
                        />
                        {dateBadge}
                      </span>

                      {ev.repeatYearly && (
                        <span className="rounded-lg bg-[var(--bg-card)] px-1.5 py-0.5 text-[10px] font-semibold">
                          Hằng năm
                        </span>
                      )}
                      {ev.repeatMonthlyLunar && (
                        <span className="rounded-lg bg-[var(--bg-card)] px-1.5 py-0.5 text-[10px] font-semibold">
                          Hằng tháng ÂL
                        </span>
                      )}
                      {ev.note && (
                        <span className="text-[11px] text-ink-secondary">· {ev.note}</span>
                      )}
                    </div>
                  </div>
                </div>

                {!ev.isBuiltInHoliday && (
                  <button
                    type="button"
                    onClick={() => onRemove(ev.id)}
                    aria-label="Xóa sự kiện"
                    className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-secondary/65 transition-colors hover:bg-black/5 hover:text-terracotta dark:hover:bg-white/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </BentoCard>
  );
});
