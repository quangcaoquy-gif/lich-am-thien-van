import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  CalendarHeart,
  Download,
  Flame,
  Landmark,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  convertSolarToLunar,
  jdFromDate,
  toVietnamDateTime,
} from '../engine';
import { VIETNAM_HOLIDAYS } from '../data/vietnamHolidays';
import { QuickAddEventSheet } from '../components/today/QuickAddEventSheet';
import { BentoCard } from '../components/ui/BentoCard';
import {
  getNextEventOccurrence,
  usePersonalEvents,
} from '../hooks/usePersonalEvents';
import { NGU_HANH_MAP } from '../theme/elements';
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type PersonalEvent,
} from '../types/events';

type FilterId = 'all' | EventCategory;

const FILTERS: ReadonlyArray<{ id: FilterId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  ...EVENT_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

function getCategoryIcon(category: EventCategory) {
  switch (category) {
    case 'family':
      return <Users className="h-4 w-4" />;
    case 'anniversary':
      return <Flame className="h-4 w-4" />;
    case 'work':
      return <Briefcase className="h-4 w-4" />;
    case 'traditional':
      return <Landmark className="h-4 w-4" />;
    default:
      return <CalendarHeart className="h-4 w-4" />;
  }
}

export const EventsView: React.FC = () => {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState<string>('');
  const [addOpen, setAddOpen] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    events,
    showHolidays,
    setShowHolidays,
    addEvent,
    removeEvent,
    exportEventsJson,
    importEventsJson,
  } = usePersonalEvents();

  const vnToday = useMemo(() => toVietnamDateTime(new Date()), []);
  const todayJd = useMemo(
    () => jdFromDate(vnToday.day, vnToday.month, vnToday.year),
    [vnToday.day, vnToday.month, vnToday.year]
  );
  const todayLunar = useMemo(
    () => convertSolarToLunar(vnToday.day, vnToday.month, vnToday.year),
    [vnToday.day, vnToday.month, vnToday.year]
  );

  const sortedUpcoming = useMemo(() => {
    const pool: PersonalEvent[] = showHolidays ? [...events, ...VIETNAM_HOLIDAYS] : events;
    const normalizedQuery = query.trim().toLowerCase();

    const mapped = pool
      .filter((ev) => (filter === 'all' ? true : ev.category === filter))
      .filter((ev) => {
        if (!normalizedQuery) return true;
        return (
          ev.title.toLowerCase().includes(normalizedQuery) ||
          (ev.note?.toLowerCase().includes(normalizedQuery) ?? false)
        );
      })
      .map((ev) => {
        const occurrence = getNextEventOccurrence(ev, todayJd);
        return { event: ev, occurrence };
      })
      .filter((item) => item.occurrence !== null);

    mapped.sort((a, b) => {
      const ca = a.occurrence!.countdownDays;
      const cb = b.occurrence!.countdownDays;
      if (ca !== cb) return ca - cb;
      return a.event.title.localeCompare(b.event.title, 'vi');
    });

    return mapped;
  }, [events, showHolidays, filter, query, todayJd]);

  const handleExport = () => {
    const json = exportEventsJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lich-am-su-kien-${vnToday.year}-${vnToday.month}-${vnToday.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback(`Đã xuất ${events.length} sự kiện cá nhân ra tệp JSON.`);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importEventsJson(text, 'merge');
      setFeedback(`Đã nhập thành công ${res.importedCount} sự kiện.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Không thể đọc tệp JSON.');
    } finally {
      e.target.value = '';
      window.setTimeout(() => setFeedback(null), 4000);
    }
  };

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Notion Database 3D Clay Toolbar */}
      <BentoCard delay={0} className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="clay-subtle flex min-h-[44px] flex-1 items-center gap-2 rounded-2xl px-3.5 py-2">
            <Search className="h-4 w-4 shrink-0 text-ink-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm sự kiện Âm / Dương lịch..."
              className="w-full bg-transparent text-[13px] font-semibold text-ink-primary placeholder:text-ink-secondary focus:outline-none"
            />
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94, y: 2 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => setAddOpen(true)}
            className="clay-button-terracotta flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl px-4 text-[13px] font-extrabold"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Thêm</span>
          </motion.button>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <motion.button
                key={f.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(f.id)}
                className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all ${
                  active
                    ? 'clay-button-leaf'
                    : 'clay-subtle text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {f.label}
              </motion.button>
            );
          })}
        </div>

        {/* Holidays Toggle & JSON Backup Bar */}
        <div className="mt-3 pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[12px] font-semibold text-ink-secondary">
            <input
              type="checkbox"
              checked={showHolidays}
              onChange={(e) => setShowHolidays(e.target.checked)}
              className="h-4 w-4 rounded accent-[#D95338]"
            />
            <span className="inline-flex items-center gap-1 text-ink-primary font-bold">
              <Sparkles className="h-3.5 w-3.5 text-[#F2A93B]" />
              Ngày lễ Việt Nam
            </span>
          </label>

          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95, y: 1.5 }}
              onClick={handleExport}
              className="clay-button inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[11.5px] font-bold text-ink-secondary hover:text-ink-primary"
            >
              <Download className="h-3.5 w-3.5 text-leaf" />
              <span>Xuất JSON</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95, y: 1.5 }}
              onClick={() => fileInputRef.current?.click()}
              className="clay-button inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[11.5px] font-bold text-ink-secondary hover:text-ink-primary"
            >
              <Upload className="h-3.5 w-3.5 text-terracotta" />
              <span>Nhập JSON</span>
            </motion.button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {feedback && (
          <p className="mt-2.5 rounded-2xl bg-leaf/15 px-3.5 py-2 text-[12px] font-bold text-[#235937] dark:text-[#72C763]">
            {feedback}
          </p>
        )}
      </BentoCard>

      {/* Upcoming Chronological 3D Event Cards */}
      {sortedUpcoming.length === 0 ? (
        <BentoCard delay={0.05} className="p-6 text-center">
          <p className="text-[13px] font-semibold text-ink-secondary">
            Không có sự kiện nào khớp bộ lọc hiện tại.
          </p>
        </BentoCard>
      ) : (
        <div className="flex flex-col gap-3">
          {sortedUpcoming.map(({ event: ev, occurrence }, index) => {
            const accent = NGU_HANH_MAP[ev.accent];
            const occ = occurrence!;
            const catLabel =
              EVENT_CATEGORIES.find((c) => c.id === ev.category)?.label ?? 'Sự kiện';

            const countdownLabel =
              occ.countdownDays === 0
                ? 'Hôm nay'
                : occ.countdownDays === 1
                ? 'Ngày mai'
                : `Còn ${occ.countdownDays} ngày`;

            const primaryDateText =
              ev.calendarType === 'lunar'
                ? `${pad2(occ.lunarDate.day)}/${pad2(occ.lunarDate.month)} Âm lịch`
                : `${pad2(occ.solarDate.day)}/${pad2(occ.solarDate.month)} Dương lịch`;

            const secondaryDateText =
              ev.calendarType === 'lunar'
                ? `DL ${pad2(occ.solarDate.day)}/${pad2(occ.solarDate.month)}/${occ.solarDate.year}`
                : `ÂL ${pad2(occ.lunarDate.day)}/${pad2(occ.lunarDate.month)}/${occ.lunarDate.year}`;

            return (
              <BentoCard
                key={ev.id}
                delay={Math.min(0.24, 0.03 * (index + 1))}
                className="relative p-4 pl-5"
              >
                {/* 3D Pinned Color Tab */}
                <span
                  aria-hidden="true"
                  className="absolute left-2 top-4 bottom-4 w-1.5 rounded-full"
                  style={{
                    background: `linear-gradient(180deg, ${accent.highlightHex}, ${accent.hex})`,
                  }}
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                      style={{
                        backgroundColor: accent.softBg,
                        border: `1px solid ${accent.softBorder}`,
                        color: accent.hex,
                        boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.55)',
                      }}
                    >
                      {getCategoryIcon(ev.category)}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-[15px] font-extrabold text-ink-primary">
                        {ev.title}
                      </h3>

                      <div className="num-tabular mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-secondary">
                        <span className="font-serif-vn font-bold text-ink-primary">
                          {primaryDateText}
                        </span>
                        <span>·</span>
                        <span className="font-semibold">{secondaryDateText}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded-lg px-2 py-0.5 text-[10.5px] font-bold"
                          style={{
                            backgroundColor: accent.softBg,
                            color: accent.hex,
                          }}
                        >
                          {catLabel}
                        </span>

                        {ev.repeatYearly && (
                          <span className="rounded-lg clay-subtle px-2 py-0.5 text-[10.5px] font-semibold text-ink-secondary">
                            {ev.calendarType === 'lunar' ? 'Lặp hằng năm ÂL' : 'Lặp hằng năm'}
                          </span>
                        )}

                        {ev.repeatMonthlyLunar && (
                          <span className="rounded-lg clay-subtle px-2 py-0.5 text-[10.5px] font-semibold text-ink-secondary">
                            Hằng tháng ÂL
                          </span>
                        )}

                        {ev.note && (
                          <span className="text-[11.5px] text-ink-secondary">· {ev.note}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`num-tabular rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        occ.countdownDays === 0
                          ? 'bg-leaf/18 text-[#235937] dark:text-[#72C763]'
                          : occ.countdownDays <= 7
                          ? 'bg-[#D95338]/15 text-[#B83B24] dark:text-[#FFE6A7]'
                          : 'clay-subtle text-ink-primary'
                      }`}
                    >
                      {countdownLabel}
                    </span>

                    {!ev.isBuiltInHoliday && (
                      <button
                        type="button"
                        onClick={() => removeEvent(ev.id)}
                        aria-label="Xóa sự kiện"
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-secondary/65 transition-colors hover:bg-black/5 hover:text-terracotta dark:hover:bg-white/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </BentoCard>
            );
          })}
        </div>
      )}

      <QuickAddEventSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={addEvent}
        solarDate={{ day: vnToday.day, month: vnToday.month, year: vnToday.year }}
        lunarDate={todayLunar}
        editableDate
        heading="Tạo sự kiện mới"
      />
    </div>
  );
};
