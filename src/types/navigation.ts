export type TabId = 'today' | 'calendar' | 'astronomy' | 'events';

export interface TabDefinition {
  id: TabId;
  shortLabel: string;
  title: string;
  subtitle: string;
}

export const TABS: TabDefinition[] = [
  {
    id: 'today',
    shortLabel: 'Hôm nay',
    title: 'Hôm nay',
    subtitle: 'Mặt trăng & Tóm tắt ngày',
  },
  {
    id: 'calendar',
    shortLabel: 'Lịch tháng',
    title: 'Lịch tháng',
    subtitle: 'Lưới lịch Dương – Âm trực quan',
  },
  {
    id: 'astronomy',
    shortLabel: 'Thiên văn',
    title: 'Thiên văn & Ngũ hành',
    subtitle: 'Chu kỳ trăng, 24 tiết khí & năng lượng',
  },
  {
    id: 'events',
    shortLabel: 'Sự kiện',
    title: 'Sự kiện',
    subtitle: 'Nhắc lịch theo ngày Âm kiểu Notion',
  },
];
