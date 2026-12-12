/**
 * Five Elements (Ngũ Hành) & Nạp Âm Analysis Engine
 * Offline client-side calculation aligned with UTC+7 Lunar Calendar & Solar Terms.
 */

import { getSolarTermInfo, resolveVietnamInstant } from './astronomy.ts';
import {
  type CanChiPair,
  DIA_CHI,
  THIEN_CAN,
  getDailyAlmanac,
} from './lunarCalendar.ts';

export type NguHanhKey = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export type ElementRelationType =
  | 'dong_hanh'
  | 'tuong_sinh_xuat'
  | 'tuong_sinh_nhap'
  | 'khac_xuat'
  | 'bi_khac';

export interface ElementMeta {
  key: NguHanhKey;
  name: string;
  attributes: string;
}

export interface NapAmInfo {
  sexagenaryIndex: number;
  pairIndex: number;
  canChi: string;
  napAmName: string;
  element: NguHanhKey;
  elementName: string;
}

export interface ElementRelationInfo {
  from: NguHanhKey;
  to: NguHanhKey;
  relation: ElementRelationType;
  label: string;
  /** Numeric affinity weight: +2 (sinh nhập), +1 (đồng hành), 0 (sinh xuất), -1 (khắc xuất), -2 (bị khắc) */
  weight: number;
}

export interface ElementChartPoint {
  key: NguHanhKey;
  name: string;
  score: number;
  relationToDay: ElementRelationType;
  relationLabel: string;
  status: 'Vượng' | 'Cân bằng' | 'Trung tính' | 'Suy giảm';
}

export type StemBranchRelationType =
  | 'bao_nhat'
  | 'nghia_nhat'
  | 'chuyen_nhat'
  | 'che_nhat'
  | 'phat_nhat';

export interface DayStemBranchRelation {
  type: StemBranchRelationType;
  label: string;
  description: string;
  canElement: NguHanhKey;
  chiElement: NguHanhKey;
}

export interface DailyActionGuidance {
  summary: string;
  recommended: string[];
  limit: string[];
}

export interface FiveElementsAnalysis {
  dayCanChi: CanChiPair;
  yearCanChi: CanChiPair;
  dayNapAm: NapAmInfo;
  yearNapAm: NapAmInfo;
  seasonElement: NguHanhKey;
  dayStemBranchRelation: DayStemBranchRelation;
  /** Clean 0-100 balance scores per element for radar/bar charts */
  scores: Record<NguHanhKey, number>;
  /** Ordered array [moc, hoa, tho, kim, thuy] ready for chart rendering */
  chartData: ElementChartPoint[];
  /** 5x5 relation breakdown from the day's Nạp Âm perspective */
  relationMatrix: Record<NguHanhKey, ElementRelationInfo>;
  dominantElement: NguHanhKey;
  weakestElement: NguHanhKey;
  /** Overall equilibrium index 0-100 (higher = more balanced distribution) */
  balanceIndex: number;
  guidance: DailyActionGuidance;
}

export const NGU_HANH_ORDER: readonly NguHanhKey[] = ['moc', 'hoa', 'tho', 'kim', 'thuy'] as const;

export const NGU_HANH_META: Record<NguHanhKey, ElementMeta> = {
  moc: { key: 'moc', name: 'Mộc', attributes: 'Sinh trưởng · Khởi tạo · Mở rộng' },
  hoa: { key: 'hoa', name: 'Hỏa', attributes: 'Quang minh · Bức xạ · Động lực' },
  tho: { key: 'tho', name: 'Thổ', attributes: 'Cân bằng · Bền vững · Trung tâm' },
  kim: { key: 'kim', name: 'Kim', attributes: 'Tinh giản · Quyết đoán · Cấu trúc' },
  thuy: { key: 'thuy', name: 'Thủy', attributes: 'Tĩnh tại · Lưu thông · Chiều sâu' },
};

// Cycle order: Moc(0) -> Hoa(1) -> Tho(2) -> Kim(3) -> Thuy(4)
const CYCLE_INDEX: Record<NguHanhKey, number> = {
  moc: 0,
  hoa: 1,
  tho: 2,
  kim: 3,
  thuy: 4,
};

// Thiên Can -> Ngũ Hành: Giáp Ất Mộc, Bính Đinh Hỏa, Mậu Kỷ Thổ, Canh Tân Kim, Nhâm Quý Thủy
const CAN_ELEMENTS: readonly NguHanhKey[] = [
  'moc',
  'moc',
  'hoa',
  'hoa',
  'tho',
  'tho',
  'kim',
  'kim',
  'thuy',
  'thuy',
];

// Địa Chi -> Ngũ Hành: Tý Thủy, Sửu Thổ, Dần Mộc, Mão Mộc, Thìn Thổ, Tỵ Hỏa, Ngọ Hỏa, Mùi Thổ, Thân Kim, Dậu Kim, Tuất Thổ, Hợi Thủy
const CHI_ELEMENTS: readonly NguHanhKey[] = [
  'thuy',
  'tho',
  'moc',
  'moc',
  'tho',
  'hoa',
  'hoa',
  'tho',
  'kim',
  'kim',
  'tho',
  'thuy',
];

/**
 * 30 Nạp Âm pairs in Lục Thập Hoa Giáp (pairIndex 0..29, covering 60 Can Chi combinations).
 */
export const NAP_AM_PAIRS: ReadonlyArray<{ name: string; element: NguHanhKey }> = [
  { name: 'Hải Trung Kim', element: 'kim' }, // 0: Giáp Tý, Ất Sửu
  { name: 'Lư Trung Hỏa', element: 'hoa' }, // 1: Bính Dần, Đinh Mão
  { name: 'Đại Lâm Mộc', element: 'moc' }, // 2: Mậu Thìn, Kỷ Tỵ
  { name: 'Lộ Bàng Thổ', element: 'tho' }, // 3: Canh Ngọ, Tân Mùi
  { name: 'Kiếm Phong Kim', element: 'kim' }, // 4: Nhâm Thân, Quý Dậu
  { name: 'Sơn Đầu Hỏa', element: 'hoa' }, // 5: Giáp Tuất, Ất Hợi
  { name: 'Giản Hạ Thủy', element: 'thuy' }, // 6: Bính Tý, Đinh Sửu
  { name: 'Thành Đầu Thổ', element: 'tho' }, // 7: Mậu Dần, Kỷ Mão
  { name: 'Bạch Lạp Kim', element: 'kim' }, // 8: Canh Thìn, Tân Tỵ
  { name: 'Dương Liễu Mộc', element: 'moc' }, // 9: Nhâm Ngọ, Quý Mùi
  { name: 'Tuyền Trung Thủy', element: 'thuy' }, // 10: Giáp Thân, Ất Dậu
  { name: 'Ốc Thượng Thổ', element: 'tho' }, // 11: Bính Tuất, Đinh Hợi
  { name: 'Tích Lịch Hỏa', element: 'hoa' }, // 12: Mậu Tý, Kỷ Sửu
  { name: 'Tùng Bách Mộc', element: 'moc' }, // 13: Canh Dần, Tân Mão
  { name: 'Trường Lưu Thủy', element: 'thuy' }, // 14: Nhâm Thìn, Quý Tỵ
  { name: 'Sa Trung Kim', element: 'kim' }, // 15: Giáp Ngọ, Ất Mùi
  { name: 'Sơn Hạ Hỏa', element: 'hoa' }, // 16: Bính Thân, Đinh Dậu
  { name: 'Bình Địa Mộc', element: 'moc' }, // 17: Mậu Tuất, Kỷ Hợi
  { name: 'Bích Thượng Thổ', element: 'tho' }, // 18: Canh Tý, Tân Sửu
  { name: 'Kim Bạch Kim', element: 'kim' }, // 19: Nhâm Dần, Quý Mão
  { name: 'Phú Đăng Hỏa', element: 'hoa' }, // 20: Giáp Thìn, Ất Tỵ
  { name: 'Thiên Hà Thủy', element: 'thuy' }, // 21: Bính Ngọ, Đinh Mùi
  { name: 'Đại Trạch Thổ', element: 'tho' }, // 22: Mậu Thân, Kỷ Dậu
  { name: 'Thoa Xuyến Kim', element: 'kim' }, // 23: Canh Tuất, Tân Hợi
  { name: 'Tang Đố Mộc', element: 'moc' }, // 24: Nhâm Tý, Quý Sửu
  { name: 'Đại Khê Thủy', element: 'thuy' }, // 25: Giáp Dần, Ất Mão
  { name: 'Sa Trung Thổ', element: 'tho' }, // 26: Bính Thìn, Đinh Tỵ
  { name: 'Thiên Thượng Hỏa', element: 'hoa' }, // 27: Mậu Ngọ, Kỷ Mùi
  { name: 'Thạch Lựu Mộc', element: 'moc' }, // 28: Canh Thân, Tân Dậu
  { name: 'Đại Hải Thủy', element: 'thuy' }, // 29: Nhâm Tuất, Quý Hợi
] as const;

export function getCanElement(canIndex: number): NguHanhKey {
  return CAN_ELEMENTS[((canIndex % 10) + 10) % 10];
}

export function getChiElement(chiIndex: number): NguHanhKey {
  return CHI_ELEMENTS[((chiIndex % 12) + 12) % 12];
}

/**
 * Compute sexagenary index (0..59) from (canIndex, chiIndex).
 */
export function getSexagenaryIndex(canIndex: number, chiIndex: number): number {
  const c = ((canIndex % 10) + 10) % 10;
  const z = ((chiIndex % 12) + 12) % 12;
  if (c % 2 !== z % 2) {
    throw new RangeError(
      `Invalid Can Chi combination: ${THIEN_CAN[c]} ${DIA_CHI[z]} (polarity mismatch).`
    );
  }
  return (((6 * c - 5 * z) % 60) + 60) % 60;
}

/**
 * Map a Can Chi pair (by indices) to its Ngũ Hành Nạp Âm.
 */
export function getNapAm(canIndex: number, chiIndex: number): NapAmInfo {
  const sexagenaryIndex = getSexagenaryIndex(canIndex, chiIndex);
  const pairIndex = Math.floor(sexagenaryIndex / 2);
  const pair = NAP_AM_PAIRS[pairIndex];
  const c = ((canIndex % 10) + 10) % 10;
  const z = ((chiIndex % 12) + 12) % 12;

  return {
    sexagenaryIndex,
    pairIndex,
    canChi: `${THIEN_CAN[c]} ${DIA_CHI[z]}`,
    napAmName: pair.name,
    element: pair.element,
    elementName: NGU_HANH_META[pair.element].name,
  };
}

/**
 * Map a Vietnamese Can Chi string (e.g. "Giáp Thìn") to its Ngũ Hành Nạp Âm.
 */
export function getNapAmByName(canChiName: string): NapAmInfo {
  const parts = canChiName.trim().split(/\s+/);
  if (parts.length !== 2) {
    throw new Error(`Invalid Can Chi string: "${canChiName}"`);
  }
  const canIndex = THIEN_CAN.indexOf(parts[0] as (typeof THIEN_CAN)[number]);
  const chiIndex = DIA_CHI.indexOf(parts[1] as (typeof DIA_CHI)[number]);
  if (canIndex === -1 || chiIndex === -1) {
    throw new Error(`Unknown Can or Chi in: "${canChiName}"`);
  }
  return getNapAm(canIndex, chiIndex);
}

/**
 * Determine Tương Sinh / Tương Khắc relationship from `from` element to `to` element.
 */
export function getElementRelation(from: NguHanhKey, to: NguHanhKey): ElementRelationInfo {
  const diff = (CYCLE_INDEX[to] - CYCLE_INDEX[from] + 5) % 5;
  switch (diff) {
    case 0:
      return { from, to, relation: 'dong_hanh', label: 'Đồng hành', weight: 1 };
    case 1:
      // from generates to
      return { from, to, relation: 'tuong_sinh_xuat', label: 'Sinh xuất', weight: 0 };
    case 2:
      // from controls to
      return { from, to, relation: 'khac_xuat', label: 'Chế ngự', weight: -1 };
    case 3:
      // to controls from
      return { from, to, relation: 'bi_khac', label: 'Bị khắc', weight: -2 };
    case 4:
    default:
      // to generates from
      return { from, to, relation: 'tuong_sinh_nhap', label: 'Được sinh', weight: 2 };
  }
}

/**
 * Build the complete 5x5 Ngũ Hành Tương Sinh / Tương Khắc matrix.
 */
export const FIVE_ELEMENTS_MATRIX: Record<NguHanhKey, Record<NguHanhKey, ElementRelationInfo>> = (() => {
  const matrix = {} as Record<NguHanhKey, Record<NguHanhKey, ElementRelationInfo>>;
  for (const from of NGU_HANH_ORDER) {
    matrix[from] = {} as Record<NguHanhKey, ElementRelationInfo>;
    for (const to of NGU_HANH_ORDER) {
      matrix[from][to] = getElementRelation(from, to);
    }
  }
  return matrix;
})();

function analyzeStemBranchRelation(canIndex: number, chiIndex: number): DayStemBranchRelation {
  const canElement = getCanElement(canIndex);
  const chiElement = getChiElement(chiIndex);
  const rel = getElementRelation(canElement, chiElement);

  switch (rel.relation) {
    case 'tuong_sinh_xuat':
      return {
        type: 'bao_nhat',
        label: 'Bảo nhật (Can sinh Chi)',
        description: `${NGU_HANH_META[canElement].name} sinh ${NGU_HANH_META[chiElement].name} · Nền tảng hỗ trợ tốt`,
        canElement,
        chiElement,
      };
    case 'tuong_sinh_nhap':
      return {
        type: 'nghia_nhat',
        label: 'Nghĩa nhật (Chi sinh Can)',
        description: `${NGU_HANH_META[chiElement].name} sinh ${NGU_HANH_META[canElement].name} · Thuận đà cộng tác`,
        canElement,
        chiElement,
      };
    case 'dong_hanh':
      return {
        type: 'chuyen_nhat',
        label: 'Chuyên nhật (Đồng hành)',
        description: `Can Chi cùng hành ${NGU_HANH_META[canElement].name} · Tập trung cao độ`,
        canElement,
        chiElement,
      };
    case 'khac_xuat':
      return {
        type: 'che_nhat',
        label: 'Chế nhật (Can khắc Chi)',
        description: `${NGU_HANH_META[canElement].name} chế ${NGU_HANH_META[chiElement].name} · Cần kiểm soát nhịp độ`,
        canElement,
        chiElement,
      };
    case 'bi_khac':
    default:
      return {
        type: 'phat_nhat',
        label: 'Phạt nhật (Chi khắc Can)',
        description: `${NGU_HANH_META[chiElement].name} khắc ${NGU_HANH_META[canElement].name} · Dễ phát sinh ma sát`,
        canElement,
        chiElement,
      };
  }
}

const ELEMENT_RECOMMENDATIONS: Record<NguHanhKey, readonly string[]> = {
  moc: [
    'Khởi động đầu việc mới, phác thảo ý tưởng và mở rộng phạm vi nghiên cứu.',
    'Sắp xếp lộ trình dài hạn hoặc học thêm kỹ năng chuyên môn mới.',
  ],
  hoa: [
    'Ưu tiên thuyết trình, trao đổi nhóm, chốt phản hồi nhanh và xử lý việc cần tốc độ.',
    'Đẩy mạnh truyền thông nội bộ hoặc trình bày đề xuất trước tập thể.',
  ],
  tho: [
    'Củng cố quy trình, rà soát tài liệu, chuẩn hóa dữ liệu và hoàn thiện nền tảng.',
    'Tổ chức lại không gian làm việc và phân bổ nguồn lực ổn định.',
  ],
  kim: [
    'Ra quyết định dứt khoát, rà soát lỗi (review/audit) và tinh giản đầu việc dư thừa.',
    'Tổng hợp ngân sách, chuẩn hóa tiêu chí đánh giá và chốt mốc bàn giao.',
  ],
  thuy: [
    'Tập trung phân tích chuyên sâu, viết tài liệu kỹ thuật và điều phối thông tin linh hoạt.',
    'Lắng nghe phản hồi đa chiều trước khi cam kết kế hoạch lớn.',
  ],
};

const ELEMENT_LIMITATIONS: Record<NguHanhKey, readonly string[]> = {
  moc: [
    'Hạn chế dàn trải quá nhiều mục tiêu cùng lúc khi chưa có tiêu chí ưu tiên.',
    'Tránh trì hoãn khâu kiểm chứng tính khả thi thực tế.',
  ],
  hoa: [
    'Hạn chế phản ứng vội vàng trong thảo luận căng thẳng hoặc quyết định cảm tính.',
    'Tránh làm việc quá tải kéo dài không có khoảng nghỉ phục hồi.',
  ],
  tho: [
    'Hạn chế giữ lối mòn cũ khi bối cảnh yêu cầu điều chỉnh nhanh.',
    'Tránh ôm đồm việc thủ công thay vì tự động hóa hoặc phân quyền.',
  ],
  kim: [
    'Hạn chế phê bình cứng nhắc quá mức gây giảm tính cởi mở trong nhóm.',
    'Tránh cắt giảm khâu thử nghiệm chỉ để đạt tiến độ ngắn hạn.',
  ],
  thuy: [
    'Hạn chế phân tích quá lâu dẫn đến chậm ra quyết định chốt phương án.',
    'Tránh thay đổi kế hoạch liên tục khi chưa thống nhất với các bên liên quan.',
  ],
};

function buildGuidance(
  dominant: NguHanhKey,
  weakest: NguHanhKey,
  dayNapAm: NapAmInfo,
  balanceIndex: number,
  stemBranch: DayStemBranchRelation
): DailyActionGuidance {
  const domName = NGU_HANH_META[dominant].name;
  const weakName = NGU_HANH_META[weakest].name;
  const napAmLabel = `${dayNapAm.napAmName} (${dayNapAm.elementName})`;

  const balanceLabel =
    balanceIndex >= 75 ? 'cân bằng cao' : balanceIndex >= 55 ? 'cân bằng ổn định' : 'phân hóa rõ';

  const summary = `Nạp âm ngày ${napAmLabel}, ${stemBranch.label.toLowerCase()}. Nổi trội hành ${domName}, suy giảm hành ${weakName}, độ cân bằng ${balanceIndex}/100 (${balanceLabel}).`;

  const recommended = [
    ...ELEMENT_RECOMMENDATIONS[dominant],
    `Bổ trợ hành ${weakName}: ${ELEMENT_RECOMMENDATIONS[weakest][0].charAt(0).toLowerCase()}${ELEMENT_RECOMMENDATIONS[weakest][0].slice(1)}`,
  ];

  const limit = [...ELEMENT_LIMITATIONS[dominant]];

  return {
    summary,
    recommended,
    limit,
  };
}

function classifyElementScore(score: number): ElementChartPoint['status'] {
  if (score >= 75) return 'Vượng';
  if (score >= 55) return 'Cân bằng';
  if (score >= 40) return 'Trung tính';
  return 'Suy giảm';
}

/**
 * Perform full Ngũ Hành analysis for any Date or Vietnam date (UTC+7).
 */
export function analyzeFiveElements(
  input: Date | { year: number; month: number; day: number; hour?: number; minute?: number } = new Date()
): FiveElementsAnalysis {
  const instant = resolveVietnamInstant(input);
  const almanac = getDailyAlmanac(instant);
  const solarTerm = getSolarTermInfo(instant);

  const dayCanChi = almanac.canChi.day;
  const yearCanChi = almanac.canChi.year;
  const dayNapAm = getNapAm(dayCanChi.canIndex, dayCanChi.chiIndex);
  const yearNapAm = getNapAm(yearCanChi.canIndex, yearCanChi.chiIndex);

  // Seasonal Earth element during the final ~18 days of each season (Thìn/Tuất/Sửu/Mùi branch)
  // or directly from solar term season element blended with solar month branch.
  const solarMonthElement = getChiElement(solarTerm.solarMonthChiIndex);
  const seasonElement = solarTerm.currentTerm.seasonElement;

  const dayCanEl = getCanElement(dayCanChi.canIndex);
  const dayChiEl = getChiElement(dayCanChi.chiIndex);
  const dayStemBranchRelation = analyzeStemBranchRelation(
    dayCanChi.canIndex,
    dayCanChi.chiIndex
  );

  // Compute raw elemental strength from 5 deterministic sources:
  // 1. Day Nạp Âm (primary, weight 22)
  // 2. Day Thiên Can (weight 16)
  // 3. Day Địa Chi (weight 16)
  // 4. Season / Solar Month Branch (weight 14)
  // 5. Year Nạp Âm background (weight 8)
  const sources: ReadonlyArray<{ el: NguHanhKey; weight: number }> = [
    { el: dayNapAm.element, weight: 22 },
    { el: dayCanEl, weight: 16 },
    { el: dayChiEl, weight: 16 },
    { el: solarMonthElement, weight: 10 },
    { el: seasonElement, weight: 6 },
    { el: yearNapAm.element, weight: 8 },
  ];

  // Influence multiplier by Tương Sinh / Tương Khắc from each source onto target element `e`:
  // dong_hanh: +1.0, tuong_sinh_xuat (source generates e): +0.7,
  // tuong_sinh_nhap (e generates source -> drains e slightly): -0.15,
  // khac_xuat (source controls e): -0.55, bi_khac (e controls source): -0.2
  const rawScores: Record<NguHanhKey, number> = {
    moc: 45,
    hoa: 45,
    tho: 45,
    kim: 45,
    thuy: 45,
  };

  for (const target of NGU_HANH_ORDER) {
    let delta = 0;
    for (const src of sources) {
      const rel = FIVE_ELEMENTS_MATRIX[src.el][target].relation;
      switch (rel) {
        case 'dong_hanh':
          delta += src.weight * 0.95;
          break;
        case 'tuong_sinh_xuat':
          // source generates target -> strengthens target
          delta += src.weight * 0.65;
          break;
        case 'tuong_sinh_nhap':
          // target generates source -> slight draw
          delta -= src.weight * 0.15;
          break;
        case 'khac_xuat':
          // source controls target -> weakens target
          delta -= src.weight * 0.55;
          break;
        case 'bi_khac':
          // target controls source -> moderate expenditure
          delta -= src.weight * 0.2;
          break;
      }
    }
    rawScores[target] = Math.round(Math.max(15, Math.min(98, rawScores[target] + delta)));
  }

  let dominantElement: NguHanhKey = 'moc';
  let weakestElement: NguHanhKey = 'moc';
  let maxScore = -Infinity;
  let minScore = Infinity;
  let sum = 0;

  for (const key of NGU_HANH_ORDER) {
    const val = rawScores[key];
    sum += val;
    if (val > maxScore) {
      maxScore = val;
      dominantElement = key;
    }
    if (val < minScore) {
      minScore = val;
      weakestElement = key;
    }
  }

  // Balance index: 100 minus scaled standard deviation across the 5 elements
  const mean = sum / 5;
  const variance =
    NGU_HANH_ORDER.reduce((acc, k) => acc + (rawScores[k] - mean) ** 2, 0) / 5;
  const stdDev = Math.sqrt(variance);
  const balanceIndex = Math.round(Math.max(0, Math.min(100, 100 - stdDev * 1.9)));

  const relationMatrix = FIVE_ELEMENTS_MATRIX[dayNapAm.element];
  const chartData: ElementChartPoint[] = NGU_HANH_ORDER.map((key) => {
    const rel = relationMatrix[key];
    return {
      key,
      name: NGU_HANH_META[key].name,
      score: rawScores[key],
      relationToDay: rel.relation,
      relationLabel: rel.label,
      status: classifyElementScore(rawScores[key]),
    };
  });

  const guidance = buildGuidance(
    dominantElement,
    weakestElement,
    dayNapAm,
    balanceIndex,
    dayStemBranchRelation
  );

  return {
    dayCanChi,
    yearCanChi,
    dayNapAm,
    yearNapAm,
    seasonElement,
    dayStemBranchRelation,
    scores: rawScores,
    chartData,
    relationMatrix,
    dominantElement,
    weakestElement,
    balanceIndex,
    guidance,
  };
}
