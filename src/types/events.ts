import type { NguHanhKey } from '../theme/elements';

export type EventCalendarType = 'solar' | 'lunar';
export type EventCategory = 'family' | 'anniversary' | 'work' | 'traditional';

export interface EventCategoryMeta {
  id: EventCategory;
  label: string;
  accent: NguHanhKey;
}

export const EVENT_CATEGORIES: readonly EventCategoryMeta[] = [
  { id: 'family', label: 'Gia đình', accent: 'moc' },
  { id: 'anniversary', label: 'Giỗ chạp', accent: 'kim' },
  { id: 'work', label: 'Công việc', accent: 'thuy' },
  { id: 'traditional', label: 'Lễ truyền thống', accent: 'hoa' },
] as const;

export interface PersonalEvent {
  id: string;
  title: string;
  calendarType: EventCalendarType;
  /** Solar day/month/year when calendarType === 'solar' */
  solarDay?: number;
  solarMonth?: number;
  solarYear?: number;
  /** Lunar day/month/year when calendarType === 'lunar' */
  lunarDay?: number;
  lunarMonth?: number;
  lunarYear?: number;
  isLeapMonth?: boolean;
  /** Repeat every year on this solar or lunar date */
  repeatYearly: boolean;
  /** Optional monthly repeat on lunar day (e.g., Mùng 1 or Rằm) */
  repeatMonthlyLunar?: boolean;
  category: EventCategory;
  accent: NguHanhKey;
  note?: string;
  completedDates?: string[];
  createdAt: string;
  /** True for built-in Vietnamese holiday entries */
  isBuiltInHoliday?: boolean;
}

export interface CreatePersonalEventInput {
  title: string;
  calendarType: EventCalendarType;
  day: number;
  month: number;
  year: number;
  isLeapMonth?: boolean;
  repeatYearly: boolean;
  repeatMonthlyLunar?: boolean;
  category: EventCategory;
  accent: NguHanhKey;
  note?: string;
}
