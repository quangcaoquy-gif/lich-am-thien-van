/**
 * Vietnamese Lunar Calendar Engine (Ho Ngoc Duc / Jean Meeus)
 * Fixed timezone: Vietnam Standard Time (UTC+7)
 * Supported Gregorian/Lunar year range: 1900 - 2100
 */

import {
  VIETNAM_TIMEZONE_HOURS,
  getSolarTermInfo,
  getSunLongitudeDeg,
  jdFromDate,
  jdToDate,
  newMoonUT,
  resolveVietnamInstant,
  toVietnamDateTime,
} from './astronomy.ts';

export const MIN_SUPPORTED_YEAR = 1900;
export const MAX_SUPPORTED_YEAR = 2100;

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const WEEKDAY_NAMES = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export const THAN_SAT_12 = [
  { name: 'Thanh Long', isHoangDao: true },
  { name: 'Minh Đường', isHoangDao: true },
  { name: 'Thiên Hình', isHoangDao: false },
  { name: 'Chu Tước', isHoangDao: false },
  { name: 'Kim Quỹ', isHoangDao: true },
  { name: 'Bảo Quang', isHoangDao: true },
  { name: 'Bạch Hổ', isHoangDao: false },
  { name: 'Ngọc Đường', isHoangDao: true },
  { name: 'Thiên Lao', isHoangDao: false },
  { name: 'Huyền Vũ', isHoangDao: false },
  { name: 'Tư Mệnh', isHoangDao: true },
  { name: 'Câu Trần', isHoangDao: false },
] as const;

export interface CanChiPair {
  canIndex: number;
  chiIndex: number;
  canName: string;
  chiName: string;
  name: string;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeapMonth: boolean;
  monthLength: 29 | 30;
  isNewMoonDay: boolean;
  isFullMoonDay: boolean;
  jd: number;
}

export interface SolarDate {
  day: number;
  month: number;
  year: number;
  jd: number;
}

export interface LunarHourInfo {
  chiIndex: number;
  chiName: string;
  canIndex: number;
  canName: string;
  canChi: string;
  startHour: number;
  endHour: number;
  timeRange: string;
  isHoangDao: boolean;
  type: 'Hoàng Đạo' | 'Hắc Đạo';
  guardianStar: string;
}

export interface TrucInfo {
  index: number;
  name: string;
  rating: 'Tốt' | 'Trung bình' | 'Xấu';
  summary: string;
}

export interface NhiThapBatTuInfo {
  index: number;
  name: string;
  fullName: string;
  element: 'Mộc' | 'Kim' | 'Thổ' | 'Nhật' | 'Nguyệt' | 'Hỏa' | 'Thủy';
  animal: string;
  group:
    | 'Đông Phương Thanh Long'
    | 'Bắc Phương Huyền Vũ'
    | 'Tây Phương Bạch Hổ'
    | 'Nam Phương Chu Tước';
  rating: 'Cát' | 'Bình' | 'Hung';
  summary: string;
}

export interface DailyAlmanacInfo {
  solar: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    weekdayIndex: number;
    weekdayName: string;
    jd: number;
  };
  lunar: LunarDate & {
    leapMonthOfYear: number | null;
  };
  canChi: {
    year: CanChiPair;
    month: CanChiPair;
    day: CanChiPair;
    hour: CanChiPair & { timeRange: string };
    fullText: string;
  };
  auspiciousDay: {
    isHoangDao: boolean;
    type: 'Hoàng Đạo' | 'Hắc Đạo';
    guardianStar: string;
  };
  hours: LunarHourInfo[];
  hoangDaoHours: LunarHourInfo[];
  hacDaoHours: LunarHourInfo[];
  truc: TrucInfo;
  saoNhiThapBatTu: NhiThapBatTuInfo;
}

export const THAP_NHI_TRUC: readonly TrucInfo[] = [
  { index: 0, name: 'Kiến', rating: 'Trung bình', summary: 'Khởi đầu, lập kế hoạch, sắp đặt' },
  { index: 1, name: 'Trừ', rating: 'Tốt', summary: 'Thanh lọc, dọn dẹp, giải quyết tồn đọng' },
  { index: 2, name: 'Mãn', rating: 'Tốt', summary: 'Hoàn thiện, nghiệm thu, bổ sung nguồn lực' },
  { index: 3, name: 'Bình', rating: 'Trung bình', summary: 'Ổn định, cân bằng, duy trì nhịp độ' },
  { index: 4, name: 'Định', rating: 'Tốt', summary: 'Ký kết, chốt phương án, xác lập mục tiêu' },
  { index: 5, name: 'Chấp', rating: 'Trung bình', summary: 'Thực thi theo quy chuẩn, bảo trì' },
  { index: 6, name: 'Phá', rating: 'Xấu', summary: 'Tháo dỡ cái cũ, tránh khởi sự lớn' },
  { index: 7, name: 'Nguy', rating: 'Xấu', summary: 'Thận trọng, kiểm soát rủi ro, hạn chế mạo hiểm' },
  { index: 8, name: 'Thành', rating: 'Tốt', summary: 'Hoàn thành, ra mắt, hợp tác, giao dịch' },
  { index: 9, name: 'Thu', rating: 'Trung bình', summary: 'Thu hồi, tổng kết, lưu trữ, kiểm kê' },
  { index: 10, name: 'Khai', rating: 'Tốt', summary: 'Mở rộng, học hỏi, khởi động dự án mới' },
  { index: 11, name: 'Bế', rating: 'Xấu', summary: 'Đóng gói, nghỉ ngơi, hoàn tất việc dở dang' },
] as const;

export const NHI_THAP_BAT_TU: readonly NhiThapBatTuInfo[] = [
  { index: 0, name: 'Giác', fullName: 'Giác Mộc Giao', element: 'Mộc', animal: 'Giao', group: 'Đông Phương Thanh Long', rating: 'Cát', summary: 'Thuận lợi khởi tạo, mở rộng công việc' },
  { index: 1, name: 'Cang', fullName: 'Cang Kim Long', element: 'Kim', animal: 'Long', group: 'Đông Phương Thanh Long', rating: 'Hung', summary: 'Ưu tiên việc thường nhật, giữ ổn định' },
  { index: 2, name: 'Đê', fullName: 'Đê Thổ Lạc', element: 'Thổ', animal: 'Lạc', group: 'Đông Phương Thanh Long', rating: 'Hung', summary: 'Nên rà soát kỹ lưỡng trước khi quyết định' },
  { index: 3, name: 'Phòng', fullName: 'Phòng Nhật Thố', element: 'Nhật', animal: 'Thố', group: 'Đông Phương Thanh Long', rating: 'Cát', summary: 'Tốt cho hợp tác, gặp gỡ và khởi công' },
  { index: 4, name: 'Tâm', fullName: 'Tâm Nguyệt Hồ', element: 'Nguyệt', animal: 'Hồ', group: 'Đông Phương Thanh Long', rating: 'Hung', summary: 'Phù hợp việc nội bộ, tránh vội vàng' },
  { index: 5, name: 'Vĩ', fullName: 'Vĩ Hỏa Hổ', element: 'Hỏa', animal: 'Hổ', group: 'Đông Phương Thanh Long', rating: 'Cát', summary: 'Tốt cho phát triển dài hạn, ký kết' },
  { index: 6, name: 'Cơ', fullName: 'Cơ Thủy Báo', element: 'Thủy', animal: 'Báo', group: 'Đông Phương Thanh Long', rating: 'Cát', summary: 'Thuận lợi giao thương, sắp xếp tài chính' },
  { index: 7, name: 'Đẩu', fullName: 'Đẩu Mộc Giải', element: 'Mộc', animal: 'Giải', group: 'Bắc Phương Huyền Vũ', rating: 'Cát', summary: 'Tốt cho xây dựng nền tảng, cải tiến quy trình' },
  { index: 8, name: 'Ngưu', fullName: 'Ngưu Kim Ngưu', element: 'Kim', animal: 'Ngưu', group: 'Bắc Phương Huyền Vũ', rating: 'Hung', summary: 'Hạn chế thay đổi đột ngột, tập trung hoàn thiện' },
  { index: 9, name: 'Nữ', fullName: 'Nữ Thổ Bức', element: 'Thổ', animal: 'Bức', group: 'Bắc Phương Huyền Vũ', rating: 'Hung', summary: 'Phù hợp nghiên cứu, xử lý việc nhỏ' },
  { index: 10, name: 'Hư', fullName: 'Hư Nhật Thử', element: 'Nhật', animal: 'Thử', group: 'Bắc Phương Huyền Vũ', rating: 'Hung', summary: 'Ưu tiên nghỉ ngơi, bảo toàn năng lượng' },
  { index: 11, name: 'Nguy', fullName: 'Nguy Nguyệt Yến', element: 'Nguyệt', animal: 'Yến', group: 'Bắc Phương Huyền Vũ', rating: 'Bình', summary: 'Cẩn trọng chi tiết, kiểm tra số liệu' },
  { index: 12, name: 'Thất', fullName: 'Thất Hỏa Trư', element: 'Hỏa', animal: 'Trư', group: 'Bắc Phương Huyền Vũ', rating: 'Cát', summary: 'Đại cát cho khởi sự, kết nối và triển khai' },
  { index: 13, name: 'Bích', fullName: 'Bích Thủy Dư', element: 'Thủy', animal: 'Dư', group: 'Bắc Phương Huyền Vũ', rating: 'Cát', summary: 'Tốt cho học thuật, viết lách và hoạch định' },
  { index: 14, name: 'Khuê', fullName: 'Khuê Mộc Lang', element: 'Mộc', animal: 'Lang', group: 'Tây Phương Bạch Hổ', rating: 'Bình', summary: 'Thuận lợi học tập, nghiên cứu văn bản' },
  { index: 15, name: 'Lâu', fullName: 'Lâu Kim Cẩu', element: 'Kim', animal: 'Cẩu', group: 'Tây Phương Bạch Hổ', rating: 'Cát', summary: 'Tốt cho tổng hợp nguồn lực, cộng tác' },
  { index: 16, name: 'Vị', fullName: 'Vị Thổ Trĩ', element: 'Thổ', animal: 'Trĩ', group: 'Tây Phương Bạch Hổ', rating: 'Cát', summary: 'Ổn định, thuận lợi cho kế hoạch bền vững' },
  { index: 17, name: 'Mão', fullName: 'Mão Nhật Kê', element: 'Nhật', animal: 'Kê', group: 'Tây Phương Bạch Hổ', rating: 'Hung', summary: 'Nên rà soát hợp đồng, tránh tranh luận' },
  { index: 18, name: 'Tất', fullName: 'Tất Nguyệt Ô', element: 'Nguyệt', animal: 'Ô', group: 'Tây Phương Bạch Hổ', rating: 'Cát', summary: 'Tốt cho xây dựng hệ thống, triển khai dự án' },
  { index: 19, name: 'Chủy', fullName: 'Chủy Hỏa Hầu', element: 'Hỏa', animal: 'Hầu', group: 'Tây Phương Bạch Hổ', rating: 'Hung', summary: 'Ưu tiên kiểm soát rủi ro, giữ nhịp đều' },
  { index: 20, name: 'Sâm', fullName: 'Sâm Thủy Viên', element: 'Thủy', animal: 'Viên', group: 'Tây Phương Bạch Hổ', rating: 'Cát', summary: 'Thuận lợi cho cầu tiến, nghiên cứu, giao lưu' },
  { index: 21, name: 'Tỉnh', fullName: 'Tỉnh Mộc Hãn', element: 'Mộc', animal: 'Hãn', group: 'Nam Phương Chu Tước', rating: 'Cát', summary: 'Tốt cho đào sâu chuyên môn, hoàn thiện sản phẩm' },
  { index: 22, name: 'Quỷ', fullName: 'Quỷ Kim Dương', element: 'Kim', animal: 'Dương', group: 'Nam Phương Chu Tước', rating: 'Hung', summary: 'Nên bảo trì, tránh ra quyết định vội' },
  { index: 23, name: 'Liễu', fullName: 'Liễu Thổ Chương', element: 'Thổ', animal: 'Chương', group: 'Nam Phương Chu Tước', rating: 'Hung', summary: 'Phù hợp rà soát nội bộ, tiết giảm khối lượng' },
  { index: 24, name: 'Tinh', fullName: 'Tinh Nhật Mã', element: 'Nhật', animal: 'Mã', group: 'Nam Phương Chu Tước', rating: 'Bình', summary: 'Cân bằng công việc hành chính và sáng tạo' },
  { index: 25, name: 'Trương', fullName: 'Trương Nguyệt Lộc', element: 'Nguyệt', animal: 'Lộc', group: 'Nam Phương Chu Tước', rating: 'Cát', summary: 'Tốt cho mở rộng quan hệ, trình bày ý tưởng' },
  { index: 26, name: 'Dực', fullName: 'Dực Hỏa Xà', element: 'Hỏa', animal: 'Xà', group: 'Nam Phương Chu Tước', rating: 'Hung', summary: 'Kiểm tra kỹ thông tin, tránh việc gấp' },
  { index: 27, name: 'Chẩn', fullName: 'Chẩn Thủy Dẫn', element: 'Thủy', animal: 'Dẫn', group: 'Nam Phương Chu Tước', rating: 'Cát', summary: 'Thuận lợi di chuyển, kết nối và hoàn tất việc' },
] as const;

function validateSolarYearRange(year: number): void {
  if (!Number.isInteger(year) || year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    throw new RangeError(
      `Year ${year} is outside supported range (${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR}).`
    );
  }
}

function validateLunarYearRange(lunarYear: number): void {
  // Allow lunarYear 1899 because Jan 1900 solar dates fall in late lunar year 1899
  if (
    !Number.isInteger(lunarYear) ||
    lunarYear < MIN_SUPPORTED_YEAR - 1 ||
    lunarYear > MAX_SUPPORTED_YEAR
  ) {
    throw new RangeError(
      `Lunar year ${lunarYear} is outside supported range (${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR}).`
    );
  }
}

function isLeapGregorianYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getSolarMonthDays(month: number, year: number): number {
  if (month === 2) return isLeapGregorianYear(year) ? 29 : 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

/**
 * Compute Julian Day Number of the k-th New Moon day in the given timezone (default UTC+7).
 */
export function getNewMoonDay(k: number, timeZone = VIETNAM_TIMEZONE_HOURS): number {
  const jdUT = newMoonUT(k);
  return Math.floor(jdUT + 0.5 + timeZone / 24);
}

/**
 * Compute Major Solar Term (Trung Khi, 0..11) at 00:00 local time on `dayNumber`.
 */
export function getSunLongitudeSector(dayNumber: number, timeZone = VIETNAM_TIMEZONE_HOURS): number {
  const lonDeg = getSunLongitudeDeg(dayNumber - 0.5 - timeZone / 24);
  return Math.floor(lonDeg / 30) % 12;
}

/**
 * Find the start Julian Day Number of Lunar Month 11 (containing Winter Solstice 270° / sector 9).
 */
export function getLunarMonth11(yy: number, timeZone = VIETNAM_TIMEZONE_HOURS): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitudeSector(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

/**
 * Find the offset (1..13) of the leap month following Lunar Month 11 `a11`.
 */
export function getLeapMonthOffset(a11: number, timeZone = VIETNAM_TIMEZONE_HOURS): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i += 1;
    arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

/**
 * Get the leap month number (1..12) of a given Lunar Year, or null if not a leap lunar year.
 */
export function getLunarLeapMonth(lunarYear: number, timeZone = VIETNAM_TIMEZONE_HOURS): number | null {
  validateLunarYearRange(lunarYear);
  const a11 = getLunarMonth11(lunarYear - 1, timeZone);
  const b11 = getLunarMonth11(lunarYear, timeZone);
  if (b11 - a11 <= 365) return null;
  const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
  const leapMonth = leapMonthDiff >= 3 ? leapMonthDiff - 2 : leapMonthDiff + 10;
  return leapMonth;
}

/**
 * Convert Gregorian Solar date (dd, mm, yy) to Vietnamese Lunar date in UTC+7.
 */
export function convertSolarToLunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = VIETNAM_TIMEZONE_HOURS
): LunarDate {
  validateSolarYearRange(yy);
  if (!Number.isInteger(mm) || mm < 1 || mm > 12) {
    throw new RangeError(`Invalid solar month: ${mm}`);
  }
  const maxDays = getSolarMonthDays(mm, yy);
  if (!Number.isInteger(dd) || dd < 1 || dd > maxDays) {
    throw new RangeError(`Invalid solar day ${dd} for ${mm}/${yy}`);
  }

  const dayNumber = jdFromDate(dd, mm, yy);
  let monthK = Math.floor((dayNumber - 2415021.076998695) / 29.530588853) + 1;
  let monthStart = getNewMoonDay(monthK, timeZone);
  while (monthStart > dayNumber) {
    monthK -= 1;
    monthStart = getNewMoonDay(monthK, timeZone);
  }
  let nextMonthStart = getNewMoonDay(monthK + 1, timeZone);
  while (nextMonthStart <= dayNumber) {
    monthK += 1;
    monthStart = nextMonthStart;
    nextMonthStart = getNewMoonDay(monthK + 1, timeZone);
  }
  const monthLength: 29 | 30 = nextMonthStart - monthStart === 30 ? 30 : 29;

  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }

  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let isLeapMonth = false;
  let lunarMonth = diff + 11;

  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        isLeapMonth = true;
      }
    }
  }

  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }

  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeapMonth,
    monthLength,
    isNewMoonDay: lunarDay === 1,
    isFullMoonDay: lunarDay === 15,
    jd: dayNumber,
  };
}

/**
 * Convert Vietnamese Lunar date to Gregorian Solar date in UTC+7.
 */
export function convertLunarToSolar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  isLeapMonth = false,
  timeZone = VIETNAM_TIMEZONE_HOURS
): SolarDate {
  validateLunarYearRange(lunarYear);
  if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) {
    throw new RangeError(`Invalid lunar month: ${lunarMonth}`);
  }
  if (!Number.isInteger(lunarDay) || lunarDay < 1 || lunarDay > 30) {
    throw new RangeError(`Invalid lunar day: ${lunarDay}`);
  }

  let a11: number;
  let b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }

  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }

  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (isLeapMonth && lunarMonth !== leapMonth) {
      throw new RangeError(
        `Lunar year ${lunarYear} does not have leap month ${lunarMonth} (leap month is ${leapMonth}).`
      );
    }
    if (isLeapMonth || off >= leapOff) {
      off += 1;
    }
  } else if (isLeapMonth) {
    throw new RangeError(`Lunar year ${lunarYear} is not a leap year.`);
  }

  const monthStart = getNewMoonDay(k + off, timeZone);
  const nextMonthStart = getNewMoonDay(k + off + 1, timeZone);
  const monthLength = nextMonthStart - monthStart;
  if (lunarDay > monthLength) {
    throw new RangeError(
      `Lunar month ${lunarMonth}${isLeapMonth ? ' nhuận' : ''}/${lunarYear} only has ${monthLength} days.`
    );
  }

  const jd = monthStart + lunarDay - 1;
  const { day, month, year } = jdToDate(jd);
  return { day, month, year, jd };
}

function makeCanChiPair(canIndex: number, chiIndex: number): CanChiPair {
  const c = ((canIndex % 10) + 10) % 10;
  const z = ((chiIndex % 12) + 12) % 12;
  return {
    canIndex: c,
    chiIndex: z,
    canName: THIEN_CAN[c],
    chiName: DIA_CHI[z],
    name: `${THIEN_CAN[c]} ${DIA_CHI[z]}`,
  };
}

export function getCanChiYear(lunarYear: number): CanChiPair {
  return makeCanChiPair(lunarYear + 6, lunarYear + 8);
}

export function getCanChiMonth(lunarYear: number, lunarMonth: number): CanChiPair {
  const canIndex = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIndex = (lunarMonth + 1) % 12;
  return makeCanChiPair(canIndex, chiIndex);
}

export function getCanChiDay(jd: number): CanChiPair {
  return makeCanChiPair(jd + 9, jd + 1);
}

export function getHourChiIndexFromClockHour(hour: number): number {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  return h === 23 || h === 0 ? 0 : Math.floor((h + 1) / 2);
}

export function formatHourRange(chiIndex: number): string {
  const z = ((chiIndex % 12) + 12) % 12;
  const startHour = z === 0 ? 23 : z * 2 - 1;
  const endHour = z === 0 ? 1 : z * 2 + 1;
  const s = startHour < 10 ? `0${startHour}:00` : `${startHour}:00`;
  const e = endHour < 10 ? `0${endHour}:00` : `${endHour}:00`;
  return `${s}-${e}`;
}

export function getCanChiHour(dayCanIndex: number, hourChiIndex: number): CanChiPair {
  const baseHourCan = (dayCanIndex * 2) % 10;
  return makeCanChiPair(baseHourCan + hourChiIndex, hourChiIndex);
}

/**
 * Determine 12 hours (Gio Hoang Dao / Hac Dao) for a day given its JDN.
 * Uses the classic 12 Than Sat cycle anchored to the Day Earthly Branch.
 */
export function getTwelveHoursOfDay(jd: number): LunarHourInfo[] {
  const dayCanChi = getCanChiDay(jd);
  const dayChi = dayCanChi.chiIndex;

  // Thanh Long starts at: Dan/Than->Ty(0), Mao/Dau->Dan(2), Thin/Tuat->Thin(4),
  // Ty/Hoi->Ngo(6), Ty/Ngo->Than(8), Suu/Mui->Tuat(10)
  const thanhLongStartByDayChi: readonly number[] = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6];
  const thanhLongStart = thanhLongStartByDayChi[dayChi];

  const hours: LunarHourInfo[] = [];
  for (let chiIndex = 0; chiIndex < 12; chiIndex++) {
    const startHour = chiIndex === 0 ? 23 : chiIndex * 2 - 1;
    const endHour = chiIndex === 0 ? 1 : chiIndex * 2 + 1;
    const hourPair = getCanChiHour(dayCanChi.canIndex, chiIndex);
    const thanSatOffset = (chiIndex - thanhLongStart + 12) % 12;
    const thanSat = THAN_SAT_12[thanSatOffset];

    hours.push({
      chiIndex,
      chiName: DIA_CHI[chiIndex],
      canIndex: hourPair.canIndex,
      canName: hourPair.canName,
      canChi: hourPair.name,
      startHour,
      endHour,
      timeRange: formatHourRange(chiIndex),
      isHoangDao: thanSat.isHoangDao,
      type: thanSat.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo',
      guardianStar: thanSat.name,
    });
  }

  return hours;
}

/**
 * Determine Day Hoang Dao / Hac Dao status from Lunar Month and Day Branch.
 */
export function getAuspiciousDayStatus(
  lunarMonth: number,
  dayChiIndex: number
): { isHoangDao: boolean; type: 'Hoàng Đạo' | 'Hắc Đạo'; guardianStar: string } {
  const thanhLongStartByMonth = (((lunarMonth - 1) % 6) * 2) % 12;
  const offset = (dayChiIndex - thanhLongStartByMonth + 12) % 12;
  const thanSat = THAN_SAT_12[offset];
  return {
    isHoangDao: thanSat.isHoangDao,
    type: thanSat.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo',
    guardianStar: thanSat.name,
  };
}

/**
 * Calculate 12 Truc (Kien, Tru, Man, ...) from Solar Month Branch (Tiet Khi) and Day Branch.
 */
export function getTrucOfDay(solarMonthChiIndex: number, dayChiIndex: number): TrucInfo {
  const idx = ((dayChiIndex - solarMonthChiIndex) % 12 + 12) % 12;
  return THAP_NHI_TRUC[idx];
}

/**
 * Calculate 28 Lunar Mansions (Nhi Thap Bat Tu) from integer Julian Day Number.
 */
export function getSaoNhiThapBatTu(jd: number): NhiThapBatTuInfo {
  const idx = ((jd + 11) % 28 + 28) % 28;
  return NHI_THAP_BAT_TU[idx];
}

/**
 * Full daily Vietnamese Almanac & Lunar Calendar summary in fixed UTC+7.
 */
export function getDailyAlmanac(
  input: Date | { year: number; month: number; day: number; hour?: number; minute?: number } = new Date()
): DailyAlmanacInfo {
  const instant = resolveVietnamInstant(input);
  const vn = toVietnamDateTime(instant);
  const jd = jdFromDate(vn.day, vn.month, vn.year);
  const weekdayIndex = (jd + 1) % 7; // 0 = Chu Nhat, 1 = Thu Hai, ..., 6 = Thu Bay

  const lunar = convertSolarToLunar(vn.day, vn.month, vn.year);
  const leapMonthOfYear = getLunarLeapMonth(lunar.year);

  const yearCanChi = getCanChiYear(lunar.year);
  const monthCanChi = getCanChiMonth(lunar.year, lunar.month);
  const dayCanChi = getCanChiDay(jd);

  const hourChiIndex = getHourChiIndexFromClockHour(vn.hour);
  const hourPair = getCanChiHour(dayCanChi.canIndex, hourChiIndex);
  const hours = getTwelveHoursOfDay(jd);

  const solarTerms = getSolarTermInfo(instant);
  const truc = getTrucOfDay(solarTerms.solarMonthChiIndex, dayCanChi.chiIndex);
  const saoNhiThapBatTu = getSaoNhiThapBatTu(jd);
  const auspiciousDay = getAuspiciousDayStatus(lunar.month, dayCanChi.chiIndex);

  return {
    solar: {
      year: vn.year,
      month: vn.month,
      day: vn.day,
      hour: vn.hour,
      minute: vn.minute,
      weekdayIndex,
      weekdayName: WEEKDAY_NAMES[weekdayIndex],
      jd,
    },
    lunar: {
      ...lunar,
      leapMonthOfYear,
    },
    canChi: {
      year: yearCanChi,
      month: monthCanChi,
      day: dayCanChi,
      hour: {
        ...hourPair,
        timeRange: formatHourRange(hourChiIndex),
      },
      fullText: `Ngày ${dayCanChi.name}, tháng ${monthCanChi.name}, năm ${yearCanChi.name}`,
    },
    auspiciousDay,
    hours,
    hoangDaoHours: hours.filter((h) => h.isHoangDao),
    hacDaoHours: hours.filter((h) => !h.isHoangDao),
    truc,
    saoNhiThapBatTu,
  };
}
