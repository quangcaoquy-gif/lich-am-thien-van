import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type LunarDate,
  type SolarDate,
  MAX_SUPPORTED_YEAR,
  convertLunarToSolar,
  convertSolarToLunar,
  getSolarMonthDays,
  jdFromDate,
  jdToDate,
} from '../engine';
import type { CreatePersonalEventInput, EventCategory, PersonalEvent } from '../types/events';

const STORAGE_KEY = 'lich-am-thien-van:personal-events:v1';
const HOLIDAY_TOGGLE_KEY = 'lich-am-thien-van:show-holidays:v1';

const DEFAULT_SEED_EVENTS: PersonalEvent[] = [
  {
    id: 'seed-gio-ong-noi',
    title: 'Ngày giỗ Ông Nội',
    calendarType: 'lunar',
    lunarDay: 4,
    lunarMonth: 12,
    lunarYear: 2026,
    isLeapMonth: false,
    repeatYearly: true,
    category: 'anniversary',
    accent: 'kim',
    note: 'Nhắc trước 3 ngày · Sum họp gia đình',
    completedDates: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'seed-sinh-nhat-me',
    title: 'Sinh nhật Mẹ (Âm lịch)',
    calendarType: 'lunar',
    lunarDay: 20,
    lunarMonth: 11,
    lunarYear: 2026,
    isLeapMonth: false,
    repeatYearly: true,
    category: 'family',
    accent: 'moc',
    note: 'Lặp lại hằng năm theo Âm lịch',
    completedDates: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'seed-vong-monthly',
    title: 'Ngày Vọng (Rằm) · Tổng kết giữa tháng',
    calendarType: 'lunar',
    lunarDay: 15,
    lunarMonth: 11,
    lunarYear: 2026,
    repeatYearly: false,
    repeatMonthlyLunar: true,
    category: 'work',
    accent: 'thuy',
    note: 'Trăng tròn 100% · Rà soát kế hoạch',
    completedDates: [],
    createdAt: '2026-11-15T00:00:00.000Z',
  },
  {
    id: 'seed-today-sync',
    title: 'Hoàn thiện kế hoạch tuần cuối năm',
    calendarType: 'lunar',
    lunarDay: 4,
    lunarMonth: 11,
    lunarYear: 2026,
    isLeapMonth: false,
    repeatYearly: false,
    category: 'work',
    accent: 'thuy',
    note: 'Đồng bộ mục tiêu công việc ngày 04/11 ÂL',
    completedDates: [],
    createdAt: '2026-12-12T00:00:00.000Z',
  },
];

function normalizeCategory(raw: unknown): EventCategory {
  if (raw === 'family' || raw === 'anniversary' || raw === 'work' || raw === 'traditional') {
    return raw;
  }
  if (raw === 'birthday') return 'family';
  if (raw === 'lunar_cycle') return 'traditional';
  return 'work';
}

function sanitizeEventList(items: unknown): PersonalEvent[] {
  if (!Array.isArray(items)) return [];
  const valid: PersonalEvent[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.title !== 'string' || !obj.title.trim()) continue;
    const calType = obj.calendarType === 'solar' ? 'solar' : 'lunar';
    const accent =
      obj.accent === 'kim' ||
      obj.accent === 'moc' ||
      obj.accent === 'thuy' ||
      obj.accent === 'hoa' ||
      obj.accent === 'tho'
        ? obj.accent
        : 'thuy';

    valid.push({
      id: typeof obj.id === 'string' && obj.id ? obj.id : `evt-${Date.now()}-${valid.length}`,
      title: obj.title.trim(),
      calendarType: calType,
      solarDay: typeof obj.solarDay === 'number' ? obj.solarDay : undefined,
      solarMonth: typeof obj.solarMonth === 'number' ? obj.solarMonth : undefined,
      solarYear: typeof obj.solarYear === 'number' ? obj.solarYear : undefined,
      lunarDay: typeof obj.lunarDay === 'number' ? obj.lunarDay : undefined,
      lunarMonth: typeof obj.lunarMonth === 'number' ? obj.lunarMonth : undefined,
      lunarYear: typeof obj.lunarYear === 'number' ? obj.lunarYear : undefined,
      isLeapMonth: Boolean(obj.isLeapMonth),
      repeatYearly: Boolean(obj.repeatYearly),
      repeatMonthlyLunar: Boolean(obj.repeatMonthlyLunar),
      category: normalizeCategory(obj.category),
      accent,
      note: typeof obj.note === 'string' && obj.note.trim() ? obj.note.trim() : undefined,
      completedDates: Array.isArray(obj.completedDates)
        ? obj.completedDates.filter((d): d is string => typeof d === 'string')
        : [],
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    });
  }
  return valid;
}

function loadEvents(): PersonalEvent[] {
  if (typeof window === 'undefined') return DEFAULT_SEED_EVENTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SEED_EVENTS;
    const parsed = JSON.parse(raw);
    const sanitized = sanitizeEventList(parsed);
    return sanitized.length > 0 ? sanitized : DEFAULT_SEED_EVENTS;
  } catch {
    return DEFAULT_SEED_EVENTS;
  }
}

function loadShowHolidays(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(HOLIDAY_TOGGLE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function formatSolarKey(solar: Pick<SolarDate, 'year' | 'month' | 'day'>): string {
  const m = solar.month < 10 ? `0${solar.month}` : `${solar.month}`;
  const d = solar.day < 10 ? `0${solar.day}` : `${solar.day}`;
  return `${solar.year}-${m}-${d}`;
}

export function doesEventMatchDay(
  event: PersonalEvent,
  solar: Pick<SolarDate, 'year' | 'month' | 'day'>,
  lunar: Pick<LunarDate, 'year' | 'month' | 'day' | 'isLeapMonth'>
): boolean {
  if (event.calendarType === 'solar') {
    if (event.solarDay !== solar.day || event.solarMonth !== solar.month) return false;
    if (event.repeatYearly) return true;
    return event.solarYear === solar.year;
  }

  if (event.lunarDay !== lunar.day) return false;
  if (event.repeatMonthlyLunar && !lunar.isLeapMonth) return true;

  if (event.lunarMonth !== lunar.month) return false;
  const eventLeap = Boolean(event.isLeapMonth);
  if (event.repeatYearly) {
    return !lunar.isLeapMonth;
  }
  return eventLeap === lunar.isLeapMonth && event.lunarYear === lunar.year;
}

export interface EventOccurrence {
  nextJd: number;
  countdownDays: number;
  solarDate: { day: number; month: number; year: number };
  lunarDate: { day: number; month: number; year: number; isLeapMonth: boolean };
}

/**
 * Compute the next occurrence on or after `todayJd` for countdown & chronological sorting.
 */
export function getNextEventOccurrence(
  event: PersonalEvent,
  todayJd: number
): EventOccurrence | null {
  const todaySolar = jdToDate(todayJd);
  const todayLunar = convertSolarToLunar(todaySolar.day, todaySolar.month, todaySolar.year);

  if (event.calendarType === 'solar') {
    const day = event.solarDay ?? 1;
    const month = event.solarMonth ?? 1;
    if (!event.repeatYearly) {
      const year = event.solarYear ?? todaySolar.year;
      const maxD = getSolarMonthDays(month, year);
      const clampedDay = Math.min(day, maxD);
      const jd = jdFromDate(clampedDay, month, year);
      if (jd < todayJd) return null;
      const lunar = convertSolarToLunar(clampedDay, month, year);
      return {
        nextJd: jd,
        countdownDays: jd - todayJd,
        solarDate: { day: clampedDay, month, year },
        lunarDate: {
          day: lunar.day,
          month: lunar.month,
          year: lunar.year,
          isLeapMonth: lunar.isLeapMonth,
        },
      };
    }

    for (let y = todaySolar.year; y <= Math.min(MAX_SUPPORTED_YEAR, todaySolar.year + 5); y++) {
      const maxD = getSolarMonthDays(month, y);
      if (day > maxD) continue;
      const jd = jdFromDate(day, month, y);
      if (jd >= todayJd) {
        const lunar = convertSolarToLunar(day, month, y);
        return {
          nextJd: jd,
          countdownDays: jd - todayJd,
          solarDate: { day, month, year: y },
          lunarDate: {
            day: lunar.day,
            month: lunar.month,
            year: lunar.year,
            isLeapMonth: lunar.isLeapMonth,
          },
        };
      }
    }
    return null;
  }

  // Lunar monthly recurring (e.g. Mùng 1 or Rằm)
  if (event.repeatMonthlyLunar) {
    const targetDay = event.lunarDay ?? 1;
    for (let offset = 0; offset <= 65; offset++) {
      const jd = todayJd + offset;
      const s = jdToDate(jd);
      const l = convertSolarToLunar(s.day, s.month, s.year);
      if (!l.isLeapMonth && l.day === targetDay) {
        return {
          nextJd: jd,
          countdownDays: offset,
          solarDate: s,
          lunarDate: { day: l.day, month: l.month, year: l.year, isLeapMonth: l.isLeapMonth },
        };
      }
    }
    return null;
  }

  const lDay = event.lunarDay ?? 1;
  const lMonth = event.lunarMonth ?? 1;

  if (!event.repeatYearly) {
    const lYear = event.lunarYear ?? todayLunar.year;
    try {
      const s = convertLunarToSolar(lDay, lMonth, lYear, Boolean(event.isLeapMonth));
      if (s.jd < todayJd) return null;
      return {
        nextJd: s.jd,
        countdownDays: s.jd - todayJd,
        solarDate: { day: s.day, month: s.month, year: s.year },
        lunarDate: {
          day: lDay,
          month: lMonth,
          year: lYear,
          isLeapMonth: Boolean(event.isLeapMonth),
        },
      };
    } catch {
      return null;
    }
  }

  // Yearly lunar repeat
  for (let y = todayLunar.year; y <= Math.min(MAX_SUPPORTED_YEAR, todayLunar.year + 3); y++) {
    for (const candidateDay of [lDay, lDay - 1]) {
      if (candidateDay < 1) continue;
      try {
        const s = convertLunarToSolar(candidateDay, lMonth, y, false);
        if (s.jd >= todayJd) {
          return {
            nextJd: s.jd,
            countdownDays: s.jd - todayJd,
            solarDate: { day: s.day, month: s.month, year: s.year },
            lunarDate: { day: candidateDay, month: lMonth, year: y, isLeapMonth: false },
          };
        }
        break;
      } catch {
        // E.g. day 30 in a 29-day lunar month -> try day 29
      }
    }
  }

  return null;
}

interface PersonalEventsContextValue {
  events: PersonalEvent[];
  showHolidays: boolean;
  setShowHolidays: (value: boolean) => void;
  addEvent: (input: CreatePersonalEventInput) => PersonalEvent;
  toggleEventCompleted: (eventId: string, solarKey: string) => void;
  removeEvent: (eventId: string) => void;
  exportEventsJson: () => string;
  importEventsJson: (jsonText: string, mode?: 'merge' | 'replace') => { importedCount: number };
}

const PersonalEventsContext = createContext<PersonalEventsContextValue | null>(null);

export const PersonalEventsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [events, setEvents] = useState<PersonalEvent[]>(loadEvents);
  const [showHolidays, setShowHolidays] = useState<boolean>(loadShowHolidays);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      // Ignore quota restrictions
    }
  }, [events]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HOLIDAY_TOGGLE_KEY, String(showHolidays));
    } catch {
      // Ignore quota restrictions
    }
  }, [showHolidays]);

  const addEvent = useCallback((input: CreatePersonalEventInput) => {
    const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const next: PersonalEvent = {
      id,
      title: input.title.trim(),
      calendarType: input.calendarType,
      ...(input.calendarType === 'solar'
        ? {
            solarDay: input.day,
            solarMonth: input.month,
            solarYear: input.year,
          }
        : {
            lunarDay: input.day,
            lunarMonth: input.month,
            lunarYear: input.year,
            isLeapMonth: Boolean(input.isLeapMonth),
          }),
      repeatYearly: input.repeatYearly,
      repeatMonthlyLunar: input.repeatMonthlyLunar,
      category: input.category,
      accent: input.accent,
      note: input.note?.trim() || undefined,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => [next, ...prev]);
    return next;
  }, []);

  const toggleEventCompleted = useCallback((eventId: string, solarKey: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const completed = new Set(ev.completedDates ?? []);
        if (completed.has(solarKey)) {
          completed.delete(solarKey);
        } else {
          completed.add(solarKey);
        }
        return { ...ev, completedDates: Array.from(completed) };
      })
    );
  }, []);

  const removeEvent = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
  }, []);

  const exportEventsJson = useCallback(() => {
    return JSON.stringify(
      {
        app: 'lich-am-thien-van',
        version: 1,
        exportedAt: new Date().toISOString(),
        events,
      },
      null,
      2
    );
  }, [events]);

  const importEventsJson = useCallback(
    (jsonText: string, mode: 'merge' | 'replace' = 'merge') => {
      const parsed = JSON.parse(jsonText);
      const rawArray = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { events?: unknown }).events)
        ? (parsed as { events: unknown }).events
        : null;
      if (!rawArray) {
        throw new Error('Tệp JSON không đúng định dạng danh sách sự kiện.');
      }
      const sanitized = sanitizeEventList(rawArray);
      if (sanitized.length === 0) {
        throw new Error('Không tìm thấy sự kiện hợp lệ trong tệp JSON.');
      }

      if (mode === 'replace') {
        setEvents(sanitized);
      } else {
        setEvents((prev) => {
          const existingIds = new Set(prev.map((e) => e.id));
          const merged = [...prev];
          for (const item of sanitized) {
            if (!existingIds.has(item.id)) {
              merged.push(item);
            }
          }
          return merged;
        });
      }
      return { importedCount: sanitized.length };
    },
    []
  );

  return (
    <PersonalEventsContext.Provider
      value={{
        events,
        showHolidays,
        setShowHolidays,
        addEvent,
        toggleEventCompleted,
        removeEvent,
        exportEventsJson,
        importEventsJson,
      }}
    >
      {children}
    </PersonalEventsContext.Provider>
  );
};

export function usePersonalEvents(): PersonalEventsContextValue {
  const ctx = useContext(PersonalEventsContext);
  if (!ctx) {
    throw new Error('usePersonalEvents must be used inside PersonalEventsProvider');
  }
  return ctx;
}
