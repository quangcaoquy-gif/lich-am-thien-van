export type NguHanhKey = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export interface NguHanhMeta {
  key: NguHanhKey;
  name: string;
  enName: string;
  hex: string;
  highlightHex: string;
  softBg: string;
  softBorder: string;
  meaning: string;
}

export const NGU_HANH_MAP: Record<NguHanhKey, NguHanhMeta> = {
  kim: {
    key: 'kim',
    name: 'Kim',
    enName: 'Metal',
    hex: '#8A94A0',
    highlightHex: '#CBD5E1',
    softBg: 'rgba(138, 148, 160, 0.16)',
    softBorder: 'rgba(138, 148, 160, 0.34)',
    meaning: 'Tinh giản · Quyết đoán · Cấu trúc',
  },
  moc: {
    key: 'moc',
    name: 'Mộc',
    enName: 'Wood',
    hex: '#3B8754',
    highlightHex: '#6BBF59',
    softBg: 'rgba(59, 135, 84, 0.14)',
    softBorder: 'rgba(59, 135, 84, 0.32)',
    meaning: 'Sinh trưởng · Khởi tạo · Mở rộng',
  },
  thuy: {
    key: 'thuy',
    name: 'Thủy',
    enName: 'Water',
    hex: '#3F7EB3',
    highlightHex: '#73B2E6',
    softBg: 'rgba(63, 126, 179, 0.14)',
    softBorder: 'rgba(63, 126, 179, 0.32)',
    meaning: 'Tĩnh tại · Lưu thông · Chiều sâu',
  },
  hoa: {
    key: 'hoa',
    name: 'Hỏa',
    enName: 'Fire',
    hex: '#D95338',
    highlightHex: '#F27D63',
    softBg: 'rgba(217, 83, 56, 0.14)',
    softBorder: 'rgba(217, 83, 56, 0.32)',
    meaning: 'Quang minh · Bức xạ · Động lực',
  },
  tho: {
    key: 'tho',
    name: 'Thổ',
    enName: 'Earth',
    hex: '#D98E2B',
    highlightHex: '#F2A93B',
    softBg: 'rgba(217, 142, 43, 0.15)',
    softBorder: 'rgba(217, 142, 43, 0.34)',
    meaning: 'Cân bằng · Bền vững · Trung tâm',
  },
};

export const NGU_HANH_LIST: NguHanhMeta[] = [
  NGU_HANH_MAP.moc,
  NGU_HANH_MAP.hoa,
  NGU_HANH_MAP.tho,
  NGU_HANH_MAP.kim,
  NGU_HANH_MAP.thuy,
];
