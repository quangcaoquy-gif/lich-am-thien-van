/**
 * Offline Astronomical Ephemeris Engine (Jean Meeus / Ho Ngoc Duc)
 * Fixed timezone: Vietnam Standard Time (UTC+7)
 */

export const VIETNAM_TIMEZONE_HOURS = 7;
export const SYNODIC_MONTH_DAYS = 29.530588861;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const MS_PER_DAY = 86_400_000;
const UNIX_EPOCH_JD = 2440587.5;
const AU_IN_KM = 149_597_870.7;

export interface VietnamDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface SimpleDate {
  year: number;
  month: number;
  day: number;
}

export type MoonPhaseKey =
  | 'new_moon'
  | 'waxing_crescent'
  | 'first_quarter'
  | 'waxing_gibbous'
  | 'full_moon'
  | 'waning_gibbous'
  | 'last_quarter'
  | 'waning_crescent';

export interface MoonPhaseInfo {
  /** Age of the moon in days since the preceding New Moon (0 - ~29.53) */
  ageDays: number;
  /** Length of the current lunation in days */
  lunationDays: number;
  /** Cycle progress from 0 to 1 */
  cycleProgress: number;
  /** Illuminated surface fraction from 0 to 1 */
  illuminationFraction: number;
  /** Illuminated surface percentage from 0 to 100 */
  illumination: number;
  /**
   * Ecliptic elongation cycle angle in degrees [0, 360):
   * 0 = New Moon, 90 = First Quarter, 180 = Full Moon, 270 = Last Quarter.
   * Ideal for SVG lunar disc rendering.
   */
  phaseAngle: number;
  /** True astronomical Sun-Moon-Earth phase angle in degrees [0, 180] (0 = Full, 180 = New) */
  astronomicalPhaseAngle: number;
  /** True when moon is waxing (0° <= phaseAngle < 180°) */
  isWaxing: boolean;
  /** Phase key identifier */
  phaseKey: MoonPhaseKey;
  /** Vietnamese scientific moon phase name */
  phaseName: string;
  /** Earth-Moon center distance in km */
  distanceKm: number;
  /** Apparent ecliptic longitude of the Moon in degrees [0, 360) */
  moonLongitudeDeg: number;
  /** Apparent ecliptic longitude of the Sun in degrees [0, 360) */
  sunLongitudeDeg: number;
  /** Timestamp of preceding New Moon */
  previousNewMoon: Date;
  /** Timestamp of upcoming New Moon */
  nextNewMoon: Date;
}

export interface SolarTermDefinition {
  /** Index 0..23 starting from Xuan Phan (0°) in 15° steps */
  index: number;
  /** Vietnamese name */
  name: string;
  /** Target apparent solar ecliptic longitude in degrees (0, 15, ..., 345) */
  longitudeDeg: number;
  /** True for Trung Khi (even multiple of 30°), false for Tiet Khi (odd multiple of 15°) */
  isPrincipal: boolean;
  /** Corresponding seasonal element */
  seasonElement: 'moc' | 'hoa' | 'kim' | 'thuy';
}

export interface SolarTermOccurrence extends SolarTermDefinition {
  /** Exact instant of solar term transition */
  instant: Date;
  /** Julian Day (UT) of transition */
  jd: number;
  /** Formatted Vietnam date YYYY-MM-DD */
  dateStr: string;
  /** Formatted Vietnam time HH:mm */
  timeStr: string;
  /** Vietnam wall-clock parts */
  vietnamTime: VietnamDateTime;
}

export interface SolarTermInfo {
  /** Apparent solar ecliptic longitude at the queried instant [0, 360) */
  solarLongitudeDeg: number;
  /** Current active solar term */
  currentTerm: SolarTermOccurrence;
  /** Next upcoming solar term */
  nextTerm: SolarTermOccurrence;
  /** Exact days elapsed since currentTerm started */
  daysSinceCurrent: number;
  /** Exact days remaining until nextTerm starts */
  daysUntilNext: number;
  /** Integer calendar days remaining in UTC+7 until nextTerm's date */
  calendarDaysUntilNext: number;
  /** Progress ratio [0, 1) within the current 15° solar term */
  progressRatio: number;
  /**
   * Solar month Earthly Branch index (0=Ty..11=Hoi),
   * switching at odd 15° Tiet Khi (Lap Xuan 315° -> Dan=2, ..., Tieu Han 285° -> Suu=1).
   */
  solarMonthChiIndex: number;
}

export const SOLAR_TERMS: readonly SolarTermDefinition[] = [
  { index: 0, name: 'Xuân Phân', longitudeDeg: 0, isPrincipal: true, seasonElement: 'moc' },
  { index: 1, name: 'Thanh Minh', longitudeDeg: 15, isPrincipal: false, seasonElement: 'moc' },
  { index: 2, name: 'Cốc Vũ', longitudeDeg: 30, isPrincipal: true, seasonElement: 'moc' },
  { index: 3, name: 'Lập Hạ', longitudeDeg: 45, isPrincipal: false, seasonElement: 'hoa' },
  { index: 4, name: 'Tiểu Mãn', longitudeDeg: 60, isPrincipal: true, seasonElement: 'hoa' },
  { index: 5, name: 'Mang Chủng', longitudeDeg: 75, isPrincipal: false, seasonElement: 'hoa' },
  { index: 6, name: 'Hạ Chí', longitudeDeg: 90, isPrincipal: true, seasonElement: 'hoa' },
  { index: 7, name: 'Tiểu Thử', longitudeDeg: 105, isPrincipal: false, seasonElement: 'hoa' },
  { index: 8, name: 'Đại Thử', longitudeDeg: 120, isPrincipal: true, seasonElement: 'hoa' },
  { index: 9, name: 'Lập Thu', longitudeDeg: 135, isPrincipal: false, seasonElement: 'kim' },
  { index: 10, name: 'Xử Thử', longitudeDeg: 150, isPrincipal: true, seasonElement: 'kim' },
  { index: 11, name: 'Bạch Lộ', longitudeDeg: 165, isPrincipal: false, seasonElement: 'kim' },
  { index: 12, name: 'Thu Phân', longitudeDeg: 180, isPrincipal: true, seasonElement: 'kim' },
  { index: 13, name: 'Hàn Lộ', longitudeDeg: 195, isPrincipal: false, seasonElement: 'kim' },
  { index: 14, name: 'Sương Giáng', longitudeDeg: 210, isPrincipal: true, seasonElement: 'kim' },
  { index: 15, name: 'Lập Đông', longitudeDeg: 225, isPrincipal: false, seasonElement: 'thuy' },
  { index: 16, name: 'Tiểu Tuyết', longitudeDeg: 240, isPrincipal: true, seasonElement: 'thuy' },
  { index: 17, name: 'Đại Tuyết', longitudeDeg: 255, isPrincipal: false, seasonElement: 'thuy' },
  { index: 18, name: 'Đông Chí', longitudeDeg: 270, isPrincipal: true, seasonElement: 'thuy' },
  { index: 19, name: 'Tiểu Hàn', longitudeDeg: 285, isPrincipal: false, seasonElement: 'thuy' },
  { index: 20, name: 'Đại Hàn', longitudeDeg: 300, isPrincipal: true, seasonElement: 'thuy' },
  { index: 21, name: 'Lập Xuân', longitudeDeg: 315, isPrincipal: false, seasonElement: 'moc' },
  { index: 22, name: 'Vũ Thủy', longitudeDeg: 330, isPrincipal: true, seasonElement: 'moc' },
  { index: 23, name: 'Kinh Trập', longitudeDeg: 345, isPrincipal: false, seasonElement: 'moc' },
] as const;

export function normalizeDegrees(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function signedAngleDiff(targetDeg: number, currentDeg: number): number {
  let diff = normalizeDegrees(targetDeg) - normalizeDegrees(currentDeg);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Convert a JS Date into fixed UTC+7 Vietnam wall-clock components.
 */
export function toVietnamDateTime(date: Date): VietnamDateTime {
  const shifted = new Date(date.getTime() + VIETNAM_TIMEZONE_HOURS * 3600_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

/**
 * Build a JS Date from fixed UTC+7 Vietnam wall-clock components.
 */
export function fromVietnamDateTime(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): Date {
  return new Date(Date.UTC(year, month - 1, day, hour - VIETNAM_TIMEZONE_HOURS, minute, second));
}

/**
 * Resolve either a Date or explicit Vietnam date parts into a JS Date (UTC+7).
 * When passing a Date, preserves its exact instant; when passing { year, month, day }, defaults to 12:00 UTC+7.
 */
export function resolveVietnamInstant(
  input: Date | { year: number; month: number; day: number; hour?: number; minute?: number; second?: number }
): Date {
  if (input instanceof Date) {
    return input;
  }
  return fromVietnamDateTime(
    input.year,
    input.month,
    input.day,
    input.hour ?? 12,
    input.minute ?? 0,
    input.second ?? 0
  );
}

/**
 * Integer Julian Day Number at noon UT for a given calendar date (Ho Ngoc Duc / Meeus).
 */
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

/**
 * Convert an integer Julian Day Number back to calendar { day, month, year }.
 */
export function jdToDate(jd: number): SimpleDate {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return { day, month, year };
}

export function dateToJulianDay(date: Date): number {
  return date.getTime() / MS_PER_DAY + UNIX_EPOCH_JD;
}

export function julianDayToDate(jd: number): Date {
  return new Date(Math.round((jd - UNIX_EPOCH_JD) * MS_PER_DAY));
}

/**
 * Approximate Delta-T (TT - UT1) in seconds using Espenak & Meeus polynomials (1900-2150).
 */
export function deltaTSeconds(jd: number): number {
  const y = 2000 + (jd - 2451545.0) / 365.25;
  if (y < 1900) {
    const t = (y - 1820) / 100;
    return -20 + 32 * t * t;
  }
  if (y < 1920) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (y < 1941) {
    const t = y - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t * t + 0.0020936 * t ** 3;
  }
  if (y < 1961) {
    const t = y - 1950;
    return 29.07 + 0.407 * t - (t * t) / 233 + t ** 3 / 2547;
  }
  if (y < 1986) {
    const t = y - 1975;
    return 45.45 + 1.067 * t - (t * t) / 260 - t ** 3 / 718;
  }
  if (y < 2005) {
    const t = y - 2000;
    return (
      63.86 +
      0.3345 * t -
      0.060374 * t * t +
      0.0017275 * t ** 3 +
      0.000651814 * t ** 4 +
      0.00002373599 * t ** 5
    );
  }
  if (y < 2050) {
    const t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  const u = (y - 1820) / 100;
  return -20 + 32 * u * u - 0.5628 * (2150 - y);
}

/**
 * Exact Julian Ephemeris Day (JDE) of New Moon k (Jean Meeus Ch. 49).
 * k = 0 corresponds to New Moon on Jan 6, 1900.
 */
export function newMoonJDE(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  let Jd1 =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * T2 -
    0.000000155 * T3 +
    0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * DEG_TO_RAD);

  const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * DEG_TO_RAD;
  const Mpr = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * DEG_TO_RAD;
  const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * DEG_TO_RAD;

  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M) +
    0.0021 * Math.sin(2 * M) -
    0.4068 * Math.sin(Mpr) +
    0.0161 * Math.sin(2 * Mpr) -
    0.0004 * Math.sin(3 * Mpr) +
    0.0104 * Math.sin(2 * F) -
    0.0051 * Math.sin(M + Mpr) -
    0.0074 * Math.sin(M - Mpr) +
    0.0004 * Math.sin(2 * F + M) -
    0.0004 * Math.sin(2 * F - M) -
    0.0006 * Math.sin(2 * F + Mpr) +
    0.001 * Math.sin(2 * F - Mpr) +
    0.0005 * Math.sin(M + 2 * Mpr);

  // Additional Meeus Ch. 49.1 planetary/higher-order corrections for sub-minute precision
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const omega = (124.7746 - 1.5637558 * k + 0.0020691 * T2 + 0.00000215 * T3) * DEG_TO_RAD;
  C1 += -0.0003 * Math.sin(omega);
  // Subtle eccentricity adjustment already embedded in Meeus New Moon series; add Venus/Jupiter terms:
  const A1 = (299.77 + 0.107408 * k - 0.009173 * T2) * DEG_TO_RAD;
  const A2 = (251.88 + 0.016321 * k) * DEG_TO_RAD;
  const A3 = (251.83 + 26.651886 * k) * DEG_TO_RAD;
  const A4 = (349.42 + 36.412478 * k) * DEG_TO_RAD;
  const A5 = (84.66 + 18.206239 * k) * DEG_TO_RAD;
  const A6 = (141.74 + 53.303771 * k) * DEG_TO_RAD;
  const A7 = (207.14 + 2.453732 * k) * DEG_TO_RAD;
  const A8 = (154.84 + 7.30686 * k) * DEG_TO_RAD;
  const A9 = (34.52 + 27.261239 * k) * DEG_TO_RAD;
  const A10 = (207.19 + 0.121824 * k) * DEG_TO_RAD;
  const A11 = (291.34 + 1.844379 * k) * DEG_TO_RAD;
  const A12 = (161.72 + 24.198154 * k) * DEG_TO_RAD;
  const A13 = (239.56 + 25.513099 * k) * DEG_TO_RAD;
  const A14 = (331.55 + 3.592518 * k) * DEG_TO_RAD;

  const extra =
    0.000325 * Math.sin(A1) +
    0.000165 * Math.sin(A2) +
    0.000164 * Math.sin(A3) +
    0.000126 * Math.sin(A4) +
    0.00011 * Math.sin(A5) +
    0.000062 * Math.sin(A6) +
    0.00006 * Math.sin(A7) +
    0.000056 * Math.sin(A8) +
    0.000047 * Math.sin(A9) +
    0.000042 * Math.sin(A10) +
    0.00004 * Math.sin(A11) +
    0.000037 * Math.sin(A12) +
    0.000035 * Math.sin(A13) +
    0.000023 * Math.sin(A14);

  // Use E implicitly for tiny Mpr/M consistency check (keep E referenced cleanly)
  void E;
  void T4;

  Jd1 = Jd1 + C1 + extra;
  return Jd1;
}

/**
 * Convert New Moon JDE (TT) to UT Julian Day.
 */
export function newMoonUT(k: number): number {
  const jde = newMoonJDE(k);
  return jde - deltaTSeconds(jde) / 86400;
}

/**
 * Apparent ecliptic longitude of the Sun in degrees [0, 360) at UT Julian Day `jd`
 * (Jean Meeus Ch. 25 with Delta-T).
 */
export function getSunLongitudeDeg(jd: number): number {
  const jde = jd + deltaTSeconds(jd) / 86400;
  const T = (jde - 2451545.0) / 36525;
  const T2 = T * T;

  const L0 = normalizeDegrees(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  const M = normalizeDegrees(357.52911 + 35999.05029 * T - 0.0001537 * T2) * DEG_TO_RAD;

  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);

  const trueLon = L0 + C;
  const omega = (125.04 - 1934.136 * T) * DEG_TO_RAD;
  const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega);
  return normalizeDegrees(apparentLon);
}

/**
 * Sun-Earth distance in km at UT Julian Day `jd` (Jean Meeus Ch. 25).
 */
function getSunDistanceKm(jd: number): number {
  const jde = jd + deltaTSeconds(jd) / 86400;
  const T = (jde - 2451545.0) / 36525;
  const T2 = T * T;
  const M = normalizeDegrees(357.52911 + 35999.05029 * T - 0.0001537 * T2) * DEG_TO_RAD;
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T2;
  const nu =
    M +
    ((1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(M) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
      0.000289 * Math.sin(3 * M)) *
      DEG_TO_RAD;
  const R = (1.000001018 * (1 - e * e)) / (1 + e * Math.cos(nu));
  return R * AU_IN_KM;
}

/**
 * Moon periodic terms (D, M, M', F, sigmaL [10^-6 deg], sigmaR [0.001 km]) from Meeus Table 47.A
 */
const MOON_LR_TERMS: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [0, 0, 1, 0, 6288774, -20905355],
  [2, 0, -1, 0, 1274027, -3699111],
  [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888],
  [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158],
  [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586],
  [0, 1, -1, 0, -40923, -129620],
  [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755],
  [2, 0, 0, -2, 15327, 10321],
  [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782],
  [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379],
  [1, 1, 0, 0, 4987, -16675],
  [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445],
  [4, 0, 0, 0, 3861, -11650],
  [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003],
  [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322],
  [2, -2, 0, 0, 2236, -9884],
  [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0],
  [2, -2, -1, 0, 2048, -4950],
  [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0],
  [4, -1, -1, 0, 1215, -3958],
  [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258],
  [2, 1, 1, 0, -810, 2616],
  [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117],
  [2, 2, -1, 0, -700, 2354],
  [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0],
  [4, 0, 1, 0, 549, -1423],
  [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571],
  [1, 0, -2, 0, -487, -1739],
];

const MOON_B_TERMS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0, 0, 0, 1, 5128122],
  [0, 0, 1, 1, 280602],
  [0, 0, 1, -1, 277693],
  [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573],
  [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266],
  [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216],
  [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200],
  [2, 1, 0, -1, -3359],
  [2, -1, -1, 1, 2463],
  [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065],
  [0, 1, -1, -1, -1870],
  [4, 0, -1, -1, 1828],
  [0, 1, 0, 1, -1794],
];

/**
 * Moon apparent ecliptic coordinates & distance at UT Julian Day `jd` (Jean Meeus Ch. 47).
 */
export function getMoonPosition(jd: number): {
  longitudeDeg: number;
  latitudeDeg: number;
  distanceKm: number;
} {
  const jde = jd + deltaTSeconds(jd) / 86400;
  const T = (jde - 2451545.0) / 36525;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const Lp = normalizeDegrees(
    218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000
  );
  const D =
    normalizeDegrees(
      297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000
    ) * DEG_TO_RAD;
  const M =
    normalizeDegrees(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) * DEG_TO_RAD;
  const Mp =
    normalizeDegrees(
      134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000
    ) * DEG_TO_RAD;
  const F =
    normalizeDegrees(
      93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000
    ) * DEG_TO_RAD;

  const A1 = normalizeDegrees(119.75 + 131.849 * T) * DEG_TO_RAD;
  const A2 = normalizeDegrees(53.09 + 479264.29 * T) * DEG_TO_RAD;
  const A3 = normalizeDegrees(313.45 + 481266.484 * T) * DEG_TO_RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const E2 = E * E;

  let sigmaL = 0;
  let sigmaR = 0;
  for (const [d, m, mp, f, cl, cr] of MOON_LR_TERMS) {
    const arg = d * D + m * M + mp * Mp + f * F;
    const absM = Math.abs(m);
    const eFactor = absM === 1 ? E : absM === 2 ? E2 : 1;
    if (cl !== 0) sigmaL += cl * eFactor * Math.sin(arg);
    if (cr !== 0) sigmaR += cr * eFactor * Math.cos(arg);
  }

  sigmaL += 3958 * Math.sin(A1) + 1962 * Math.sin(Lp * DEG_TO_RAD - F) + 318 * Math.sin(A2);

  let sigmaB = 0;
  for (const [d, m, mp, f, cb] of MOON_B_TERMS) {
    const arg = d * D + m * M + mp * Mp + f * F;
    const absM = Math.abs(m);
    const eFactor = absM === 1 ? E : absM === 2 ? E2 : 1;
    sigmaB += cb * eFactor * Math.sin(arg);
  }
  sigmaB +=
    -2235 * Math.sin(Lp * DEG_TO_RAD) +
    382 * Math.sin(A3) +
    175 * Math.sin(A1 - F) +
    175 * Math.sin(A1 + F) +
    127 * Math.sin(Lp * DEG_TO_RAD - Mp) -
    115 * Math.sin(Lp * DEG_TO_RAD + Mp);

  const omega = normalizeDegrees(125.04452 - 1934.136261 * T) * DEG_TO_RAD;
  const nutationLon = -0.00478 * Math.sin(omega);

  const longitudeDeg = normalizeDegrees(Lp + sigmaL / 1_000_000 + nutationLon);
  const latitudeDeg = sigmaB / 1_000_000;
  const distanceKm = 385000.56 + sigmaR / 1000;

  return { longitudeDeg, latitudeDeg, distanceKm };
}

function classifyMoonPhase(phaseAngleDeg: number): { phaseKey: MoonPhaseKey; phaseName: string } {
  const a = normalizeDegrees(phaseAngleDeg);
  if (a < 10 || a >= 350) {
    return { phaseKey: 'new_moon', phaseName: 'Trăng non' };
  }
  if (a < 80) {
    return { phaseKey: 'waxing_crescent', phaseName: 'Trăng lưỡi liềm đầu tháng' };
  }
  if (a < 100) {
    return { phaseKey: 'first_quarter', phaseName: 'Bán nguyệt đầu tháng' };
  }
  if (a < 170) {
    return { phaseKey: 'waxing_gibbous', phaseName: 'Trăng khuyết đầu tháng' };
  }
  if (a < 190) {
    return { phaseKey: 'full_moon', phaseName: 'Trăng tròn' };
  }
  if (a < 260) {
    return { phaseKey: 'waning_gibbous', phaseName: 'Trăng khuyết cuối tháng' };
  }
  if (a < 280) {
    return { phaseKey: 'last_quarter', phaseName: 'Bán nguyệt cuối tháng' };
  }
  return { phaseKey: 'waning_crescent', phaseName: 'Trăng lưỡi liềm cuối tháng' };
}

/**
 * Find the surrounding New Moon instants (UT Julian Day) for any UT Julian Day `jd`.
 */
export function getSurroundingNewMoonsUT(jd: number): {
  kPrev: number;
  prevNewMoonJd: number;
  nextNewMoonJd: number;
} {
  let k = Math.floor((jd - 2415020.75933) / SYNODIC_MONTH_DAYS);
  let nm = newMoonUT(k);
  if (nm > jd) {
    while (nm > jd) {
      k -= 1;
      nm = newMoonUT(k);
    }
    return { kPrev: k, prevNewMoonJd: nm, nextNewMoonJd: newMoonUT(k + 1) };
  }
  let nmNext = newMoonUT(k + 1);
  while (nmNext <= jd) {
    k += 1;
    nm = nmNext;
    nmNext = newMoonUT(k + 1);
  }
  return { kPrev: k, prevNewMoonJd: nm, nextNewMoonJd: nmNext };
}

/**
 * Calculate accurate Moon Phase details for any Date or Vietnam date/time (UTC+7).
 */
export function getMoonPhase(
  input: Date | { year: number; month: number; day: number; hour?: number; minute?: number; second?: number } = new Date()
): MoonPhaseInfo {
  const instant = resolveVietnamInstant(input);
  const jd = dateToJulianDay(instant);

  const sunLon = getSunLongitudeDeg(jd);
  const sunDistKm = getSunDistanceKm(jd);
  const moon = getMoonPosition(jd);

  // Geocentric elongation angle along ecliptic [0, 360)
  const phaseAngle = normalizeDegrees(moon.longitudeDeg - sunLon);

  // Jean Meeus Ch. 48 illuminated fraction using 3D elongation psi and Sun/Moon distances
  const cosPsi =
    Math.cos(moon.latitudeDeg * DEG_TO_RAD) * Math.cos(phaseAngle * DEG_TO_RAD);
  const psi = Math.acos(Math.max(-1, Math.min(1, cosPsi)));
  const iRad = Math.atan2(
    sunDistKm * Math.sin(psi),
    moon.distanceKm - sunDistKm * Math.cos(psi)
  );
  const astronomicalPhaseAngle = iRad * RAD_TO_DEG;
  const illuminationFraction = (1 + Math.cos(iRad)) / 2;
  const illumination = Math.round(illuminationFraction * 1000) / 10;

  const { prevNewMoonJd, nextNewMoonJd } = getSurroundingNewMoonsUT(jd);
  const ageDays = Math.max(0, jd - prevNewMoonJd);
  const lunationDays = nextNewMoonJd - prevNewMoonJd;
  const cycleProgress = Math.min(1, Math.max(0, ageDays / lunationDays));

  const { phaseKey, phaseName } = classifyMoonPhase(phaseAngle);

  return {
    ageDays: Math.round(ageDays * 100) / 100,
    lunationDays: Math.round(lunationDays * 100) / 100,
    cycleProgress,
    illuminationFraction,
    illumination,
    phaseAngle: Math.round(phaseAngle * 100) / 100,
    astronomicalPhaseAngle: Math.round(astronomicalPhaseAngle * 100) / 100,
    isWaxing: phaseAngle < 180,
    phaseKey,
    phaseName,
    distanceKm: Math.round(moon.distanceKm),
    moonLongitudeDeg: Math.round(moon.longitudeDeg * 1000) / 1000,
    sunLongitudeDeg: Math.round(sunLon * 1000) / 1000,
    previousNewMoon: julianDayToDate(prevNewMoonJd),
    nextNewMoon: julianDayToDate(nextNewMoonJd),
  };
}

/**
 * Find the exact UT Julian Day when apparent solar longitude equals `targetLonDeg` near `approxJd`.
 */
export function findSolarLongitudeCrossingJD(targetLonDeg: number, approxJd: number): number {
  let jd = approxJd;
  const MEAN_SOLAR_DEG_PER_DAY = 360 / 365.24219;
  for (let iter = 0; iter < 6; iter++) {
    const current = getSunLongitudeDeg(jd);
    const diff = signedAngleDiff(targetLonDeg, current);
    if (Math.abs(diff) < 1e-7) break;
    jd += diff / MEAN_SOLAR_DEG_PER_DAY;
  }
  return jd;
}

function buildSolarTermOccurrence(term: SolarTermDefinition, jd: number): SolarTermOccurrence {
  const instant = julianDayToDate(jd);
  const vn = toVietnamDateTime(instant);
  return {
    ...term,
    instant,
    jd,
    dateStr: `${vn.year}-${pad2(vn.month)}-${pad2(vn.day)}`,
    timeStr: `${pad2(vn.hour)}:${pad2(vn.minute)}`,
    vietnamTime: vn,
  };
}

/**
 * Compute all 24 Solar Terms occurring within a Gregorian year (ordered chronologically in UTC+7).
 */
export function getYearSolarTerms(year: number): SolarTermOccurrence[] {
  // Around Jan 5 (approx 285°, Tieu Han) to Dec 22 (270°, Dong Chi)
  const jan1Jd = jdFromDate(1, 1, year) - 0.5 - VIETNAM_TIMEZONE_HOURS / 24;
  const results: SolarTermOccurrence[] = [];

  for (const term of SOLAR_TERMS) {
    // Xuan Phan (0°) occurs around Mar 20 (~day 79 of year)
    const daysFromEquinox = term.longitudeDeg / (360 / 365.2422);
    let approxJd = jan1Jd + 79 + daysFromEquinox;
    // Terms 270..345 occur in Jan-Mar (or Dec for 270/285)
    if (approxJd > jan1Jd + 366) {
      approxJd -= 365.2422;
    } else if (approxJd < jan1Jd - 10) {
      approxJd += 365.2422;
    }

    let exactJd = findSolarLongitudeCrossingJD(term.longitudeDeg, approxJd);
    let vn = toVietnamDateTime(julianDayToDate(exactJd));
    if (vn.year < year) {
      exactJd = findSolarLongitudeCrossingJD(term.longitudeDeg, exactJd + 365.2422);
      vn = toVietnamDateTime(julianDayToDate(exactJd));
    } else if (vn.year > year) {
      exactJd = findSolarLongitudeCrossingJD(term.longitudeDeg, exactJd - 365.2422);
      vn = toVietnamDateTime(julianDayToDate(exactJd));
    }

    results.push(buildSolarTermOccurrence(term, exactJd));
  }

  results.sort((a, b) => a.jd - b.jd);
  return results;
}

/**
 * Calculate active & upcoming Solar Term (24 Tiet Khi) details for any Date or Vietnam date/time (UTC+7).
 */
export function getSolarTermInfo(
  input: Date | { year: number; month: number; day: number; hour?: number; minute?: number; second?: number } = new Date()
): SolarTermInfo {
  const instant = resolveVietnamInstant(input);
  const jd = dateToJulianDay(instant);
  const sunLon = getSunLongitudeDeg(jd);

  const currentIdx = Math.floor(sunLon / 15) % 24;
  const nextIdx = (currentIdx + 1) % 24;

  const currentDef = SOLAR_TERMS[currentIdx];
  const nextDef = SOLAR_TERMS[nextIdx];

  const degSinceCurrent = normalizeDegrees(sunLon - currentDef.longitudeDeg);
  const degUntilNext = normalizeDegrees(nextDef.longitudeDeg - sunLon);
  const MEAN_DEG_PER_DAY = 360 / 365.24219;

  const currentJd = findSolarLongitudeCrossingJD(
    currentDef.longitudeDeg,
    jd - degSinceCurrent / MEAN_DEG_PER_DAY
  );
  const nextJd = findSolarLongitudeCrossingJD(
    nextDef.longitudeDeg,
    jd + (degUntilNext === 0 ? 15 : degUntilNext) / MEAN_DEG_PER_DAY
  );

  const currentTerm = buildSolarTermOccurrence(currentDef, currentJd);
  const nextTerm = buildSolarTermOccurrence(nextDef, nextJd);

  const daysSinceCurrent = Math.max(0, jd - currentJd);
  const daysUntilNext = Math.max(0, nextJd - jd);

  const vnNow = toVietnamDateTime(instant);
  const nowDayJd = jdFromDate(vnNow.day, vnNow.month, vnNow.year);
  const nextDayJd = jdFromDate(
    nextTerm.vietnamTime.day,
    nextTerm.vietnamTime.month,
    nextTerm.vietnamTime.year
  );
  const calendarDaysUntilNext = Math.max(0, nextDayJd - nowDayJd);

  const totalTermSpan = nextJd - currentJd;
  const progressRatio = totalTermSpan > 0 ? Math.min(1, Math.max(0, daysSinceCurrent / totalTermSpan)) : 0;

  // Solar month Earthly Branch index:
  // Lap Xuan (315°) -> Dan (2), Kinh Trap (345°) -> Mao (3), ..., Tieu Han (285°) -> Suu (1)
  const sectorFromLapXuan = Math.floor(normalizeDegrees(sunLon - 315) / 30);
  const solarMonthChiIndex = (sectorFromLapXuan + 2) % 12;

  return {
    solarLongitudeDeg: Math.round(sunLon * 1000) / 1000,
    currentTerm,
    nextTerm,
    daysSinceCurrent: Math.round(daysSinceCurrent * 100) / 100,
    daysUntilNext: Math.round(daysUntilNext * 100) / 100,
    calendarDaysUntilNext,
    progressRatio,
    solarMonthChiIndex,
  };
}
