import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  fromVietnamDateTime,
  getMoonPhase,
  getSolarTermInfo,
  getYearSolarTerms,
  jdFromDate,
  jdToDate,
  toVietnamDateTime,
} from '../astronomy.ts';
import {
  convertLunarToSolar,
  convertSolarToLunar,
  getCanChiDay,
  getCanChiMonth,
  getCanChiYear,
  getDailyAlmanac,
  getLunarLeapMonth,
  getSolarMonthDays,
} from '../lunarCalendar.ts';
import {
  FIVE_ELEMENTS_MATRIX,
  NAP_AM_PAIRS,
  NGU_HANH_ORDER,
  analyzeFiveElements,
  getElementRelation,
  getNapAm,
  getNapAmByName,
} from '../fiveElements.ts';

describe('1. Kiểm thử chéo 5+ mốc ngày thực tế & múi giờ cố định UTC+7', () => {
  it('Mốc 1: Tết Nguyên Đán 2025 (29/01/2025 -> Mùng 1 tháng 1 năm Ất Tỵ)', () => {
    const info = getDailyAlmanac({ year: 2025, month: 1, day: 29, hour: 9 });
    assert.equal(info.lunar.day, 1);
    assert.equal(info.lunar.month, 1);
    assert.equal(info.lunar.year, 2025);
    assert.equal(info.lunar.isLeapMonth, false);
    assert.equal(info.lunar.isNewMoonDay, true);
    assert.equal(info.canChi.year.name, 'Ất Tỵ');
    assert.equal(info.canChi.month.name, 'Mậu Dần');
    assert.equal(info.canChi.day.name, 'Mậu Tuất');
    assert.equal(info.auspiciousDay.guardianStar, 'Tư Mệnh');
    assert.equal(info.auspiciousDay.isHoangDao, true);
    assert.equal(info.truc.name, 'Thu');
    assert.equal(info.saoNhiThapBatTu.name, 'Sâm');

    const moon = getMoonPhase({ year: 2025, month: 1, day: 29, hour: 20 });
    assert.equal(moon.phaseName, 'Trăng non');
    assert.ok(moon.illumination < 2, `Expected illumination < 2%, got ${moon.illumination}`);
  });

  it('Mốc 2: Tết Nguyên Đán 2026 (17/02/2026 -> Mùng 1 tháng 1 năm Bính Ngọ)', () => {
    const info = getDailyAlmanac({ year: 2026, month: 2, day: 17, hour: 10 });
    assert.equal(info.lunar.day, 1);
    assert.equal(info.lunar.month, 1);
    assert.equal(info.lunar.year, 2026);
    assert.equal(info.lunar.isLeapMonth, false);
    assert.equal(info.lunar.isNewMoonDay, true);
    assert.equal(info.canChi.year.name, 'Bính Ngọ');
    assert.equal(info.canChi.month.name, 'Canh Dần');
    assert.equal(info.canChi.day.name, 'Nhâm Tuất');
    assert.equal(info.auspiciousDay.guardianStar, 'Tư Mệnh');
    assert.equal(info.truc.name, 'Thành');
    assert.equal(info.saoNhiThapBatTu.name, 'Thất');

    const moon = getMoonPhase({ year: 2026, month: 2, day: 17, hour: 20 });
    assert.equal(moon.phaseName, 'Trăng non');
    assert.ok(moon.illumination < 2, `Expected illumination < 2%, got ${moon.illumination}`);
  });

  it('Mốc 3: Tết Nguyên Đán 2027 (06/02/2027 -> Mùng 1 tháng 1 năm Đinh Mùi)', () => {
    const info = getDailyAlmanac({ year: 2027, month: 2, day: 6, hour: 12 });
    assert.equal(info.lunar.day, 1);
    assert.equal(info.lunar.month, 1);
    assert.equal(info.lunar.year, 2027);
    assert.equal(info.lunar.isLeapMonth, false);
    assert.equal(info.canChi.year.name, 'Đinh Mùi');
    assert.equal(info.canChi.month.name, 'Nhâm Dần');
    assert.equal(info.canChi.day.name, 'Bính Thìn');
    assert.equal(info.truc.name, 'Mãn');
    assert.equal(info.saoNhiThapBatTu.name, 'Đê');

    const elements = analyzeFiveElements({ year: 2027, month: 2, day: 6 });
    assert.equal(elements.dayNapAm.napAmName, 'Sa Trung Thổ');
    assert.equal(elements.dayStemBranchRelation.type, 'bao_nhat');
  });

  it('Mốc 4: Năm có tháng nhuận (2025 nhuận tháng 6 & 2023 nhuận tháng 2)', () => {
    assert.equal(getLunarLeapMonth(2025), 6);
    assert.equal(getLunarLeapMonth(2023), 2);
    assert.equal(getLunarLeapMonth(2026), null);

    // 25/07/2025 = 01/06 nhuận năm Ất Tỵ 2025
    const leap2025 = convertSolarToLunar(25, 7, 2025);
    assert.equal(leap2025.day, 1);
    assert.equal(leap2025.month, 6);
    assert.equal(leap2025.year, 2025);
    assert.equal(leap2025.isLeapMonth, true);

    // Ngày hôm trước 24/07/2025 là cuối tháng 6 thường
    const preLeap2025 = convertSolarToLunar(24, 7, 2025);
    assert.equal(preLeap2025.month, 6);
    assert.equal(preLeap2025.isLeapMonth, false);

    const back2025 = convertLunarToSolar(1, 6, 2025, true);
    assert.deepEqual({ day: back2025.day, month: back2025.month, year: back2025.year }, {
      day: 25,
      month: 7,
      year: 2025,
    });

    // 22/03/2023 = 01/02 nhuận năm Quý Mão 2023
    const leap2023 = convertSolarToLunar(22, 3, 2023);
    assert.equal(leap2023.day, 1);
    assert.equal(leap2023.month, 2);
    assert.equal(leap2023.year, 2023);
    assert.equal(leap2023.isLeapMonth, true);
  });

  it('Mốc 5: Kiểm chứng múi giờ chuẩn Việt Nam UTC+7 (Tết 2007 & ranh giới nửa đêm UTC vs UTC+7)', () => {
    // Năm 2007: Sóc lúc 16:14 UTC ngày 17/02/2007 (= 23:14 UTC+7 ngày 17/02, sang 18/02 ở UTC+8)
    // Theo chuẩn Việt Nam UTC+7, Mùng 1 Tết Đinh Hợi là 17/02/2007!
    const tet2007 = convertSolarToLunar(17, 2, 2007);
    assert.equal(tet2007.day, 1);
    assert.equal(tet2007.month, 1);
    assert.equal(tet2007.year, 2007);

    // Ranh giới UTC vs UTC+7 quanh giao thừa 2025:
    // 2025-01-28T16:59:59Z = 2025-01-28 23:59:59+07:00 (29 tháng Chạp Giáp Thìn)
    const beforeMidnightVN = new Date('2025-01-28T16:59:59.000Z');
    const vnBefore = toVietnamDateTime(beforeMidnightVN);
    assert.equal(vnBefore.day, 28);
    assert.equal(vnBefore.hour, 23);
    const almanacBefore = getDailyAlmanac(beforeMidnightVN);
    assert.equal(almanacBefore.lunar.year, 2024);
    assert.equal(almanacBefore.lunar.month, 12);
    assert.equal(almanacBefore.lunar.day, 29);

    // 2025-01-28T17:00:01Z = 2025-01-29 00:00:01+07:00 (Mùng 1 Tết Ất Tỵ)
    const afterMidnightVN = new Date('2025-01-28T17:00:01.000Z');
    const vnAfter = toVietnamDateTime(afterMidnightVN);
    assert.equal(vnAfter.day, 29);
    assert.equal(vnAfter.hour, 0);
    const almanacAfter = getDailyAlmanac(afterMidnightVN);
    assert.equal(almanacAfter.lunar.year, 2025);
    assert.equal(almanacAfter.lunar.month, 1);
    assert.equal(almanacAfter.lunar.day, 1);

    // Round-trip helper check
    const rebuilt = fromVietnamDateTime(2025, 1, 29, 0, 0, 1);
    assert.equal(rebuilt.toISOString(), '2025-01-28T17:00:01.000Z');
  });
});

describe('2. Lịch Âm Dương 1900-2100: Đảo chiều chính xác, Can Chi & 12 Giờ Hoàng Đạo', () => {
  it('Chuyển đổi hai chiều (Solar <-> Lunar) không sai lệch trong toàn bộ giai đoạn 1900–2100', () => {
    for (let y = 1900; y <= 2100; y++) {
      for (let m = 1; m <= 12; m++) {
        const days = getSolarMonthDays(m, y);
        for (let d = 1; d <= days; d++) {
          const lunar = convertSolarToLunar(d, m, y);
          assert.ok(lunar.day >= 1 && lunar.day <= 30);
          assert.ok(lunar.month >= 1 && lunar.month <= 12);
          assert.ok(lunar.monthLength === 29 || lunar.monthLength === 30);
          const solarBack = convertLunarToSolar(
            lunar.day,
            lunar.month,
            lunar.year,
            lunar.isLeapMonth
          );
          assert.equal(solarBack.day, d, `Mismatch day for ${d}/${m}/${y}`);
          assert.equal(solarBack.month, m, `Mismatch month for ${d}/${m}/${y}`);
          assert.equal(solarBack.year, y, `Mismatch year for ${d}/${m}/${y}`);
        }
      }
    }
    // Boundary almanac checks at 1900-01-01 and 2100-12-31
    const start1900 = getDailyAlmanac({ year: 1900, month: 1, day: 1 });
    assert.equal(start1900.lunar.year, 1899);
    const end2100 = getDailyAlmanac({ year: 2100, month: 12, day: 31 });
    assert.equal(end2100.lunar.year, 2100);
  });

  it('Kiểm tra ranh giới phạm vi năm 1900 - 2100 và ngày âm lịch không hợp lệ', () => {
    assert.throws(() => convertSolarToLunar(1, 1, 1899), RangeError);
    assert.throws(() => convertSolarToLunar(1, 1, 2101), RangeError);
    assert.throws(() => convertLunarToSolar(1, 3, 2025, true), RangeError);
    assert.throws(() => convertLunarToSolar(1, 1, 2026, true), RangeError);
  });

  it('Tính đúng JD hai chiều và Can Chi Năm/Tháng/Ngày/Giờ', () => {
    const jd = jdFromDate(10, 2, 2024);
    assert.deepEqual(jdToDate(jd), { day: 10, month: 2, year: 2024 });
    assert.equal(getCanChiYear(2024).name, 'Giáp Thìn');
    assert.equal(getCanChiMonth(2024, 1).name, 'Bính Dần');
    assert.equal(getCanChiDay(jd).name, 'Giáp Thìn');

    const almanac = getDailyAlmanac({ year: 2024, month: 2, day: 10, hour: 8 });
    assert.equal(almanac.truc.name, 'Mãn');
    assert.equal(almanac.auspiciousDay.guardianStar, 'Kim Quỹ');
    // Ngày Giáp Thìn -> giờ Tý là Giáp Tý, giờ Thìn (07:00-09:00) là Mậu Thìn
    assert.equal(almanac.canChi.hour.name, 'Mậu Thìn');
    assert.equal(almanac.canChi.hour.timeRange, '07:00-09:00');
  });

  it('Xác định đủ 12 Giờ (6 Hoàng Đạo, 6 Hắc Đạo) kèm khung giờ chuẩn', () => {
    const info = getDailyAlmanac({ year: 2026, month: 12, day: 12, hour: 10 });
    assert.equal(info.hours.length, 12);
    assert.equal(info.hoangDaoHours.length, 6);
    assert.equal(info.hacDaoHours.length, 6);
    assert.equal(info.hours[0].chiName, 'Tý');
    assert.equal(info.hours[0].timeRange, '23:00-01:00');
    assert.equal(info.hours[11].chiName, 'Hợi');
    assert.equal(info.hours[11].timeRange, '21:00-23:00');
  });
});

describe('3. Thiên văn học: Pha Mặt Trăng & 24 Tiết Khí (Jean Meeus)', () => {
  it('Pha Mặt Trăng đồng bộ với ngày Rằm (Vọng ~100%) và Mùng 1 (Sóc ~0%)', () => {
    // Ngày 12/12/2026 (04/11 ÂL): Trăng lưỡi liềm đầu tháng
    const sample = getDailyAlmanac({ year: 2026, month: 12, day: 12, hour: 12 });
    assert.equal(sample.lunar.day, 4);
    assert.equal(sample.lunar.month, 11);

    const moonDec12 = getMoonPhase({ year: 2026, month: 12, day: 12, hour: 12 });
    assert.equal(moonDec12.phaseName, 'Trăng lưỡi liềm đầu tháng');
    assert.equal(moonDec12.isWaxing, true);
    assert.ok(moonDec12.ageDays > 2.5 && moonDec12.ageDays < 4.5);
    assert.ok(moonDec12.illumination > 8 && moonDec12.illumination < 22);
    assert.ok(moonDec12.phaseAngle > 25 && moonDec12.phaseAngle < 60);
    assert.ok(moonDec12.distanceKm > 355000 && moonDec12.distanceKm < 407000);

    // Ngày 24/12/2026 (16/11 ÂL) hoặc 23/12/2026 (15/11 ÂL - Vọng): Trăng tròn
    const fullMoon = getMoonPhase({ year: 2026, month: 12, day: 24, hour: 0 });
    assert.equal(fullMoon.phaseName, 'Trăng tròn');
    assert.ok(fullMoon.illumination > 98, `Expected >98%, got ${fullMoon.illumination}`);
    assert.ok(Math.abs(fullMoon.phaseAngle - 180) < 10);
  });

  it('24 Tiết Khí năm 2026: đủ 24 tiết, đúng thứ tự kinh độ 15°, đúng thời điểm Xuân Phân / Đông Chí', () => {
    const terms2026 = getYearSolarTerms(2026);
    assert.equal(terms2026.length, 24);

    // Check monotonic chronology within 2026
    for (let i = 1; i < terms2026.length; i++) {
      assert.ok(terms2026[i].jd > terms2026[i - 1].jd);
    }

    const xuanPhan = terms2026.find((t) => t.name === 'Xuân Phân');
    assert.ok(xuanPhan);
    assert.equal(xuanPhan.longitudeDeg, 0);
    assert.equal(xuanPhan.vietnamTime.month, 3);
    assert.ok(xuanPhan.vietnamTime.day === 20 || xuanPhan.vietnamTime.day === 21);

    const dongChi = terms2026.find((t) => t.name === 'Đông Chí');
    assert.ok(dongChi);
    assert.equal(dongChi.longitudeDeg, 270);
    assert.equal(dongChi.vietnamTime.month, 12);
    assert.ok(dongChi.vietnamTime.day === 21 || dongChi.vietnamTime.day === 22);

    // Check active solar term on 12/12/2026 (Đại Tuyết -> Đông Chí)
    const termInfo = getSolarTermInfo({ year: 2026, month: 12, day: 12, hour: 10 });
    assert.equal(termInfo.currentTerm.name, 'Đại Tuyết');
    assert.equal(termInfo.nextTerm.name, 'Đông Chí');
    assert.ok(termInfo.solarLongitudeDeg > 255 && termInfo.solarLongitudeDeg < 270);
    assert.ok(termInfo.calendarDaysUntilNext >= 9 && termInfo.calendarDaysUntilNext <= 10);
  });
});

describe('4. Ngũ Hành Nạp Âm, Ma trận Tương Sinh/Khắc & Gợi ý hiện đại', () => {
  it('Ánh xạ chính xác toàn bộ Lục Thập Hoa Giáp sang 30 cặp Nạp Âm', () => {
    assert.equal(NAP_AM_PAIRS.length, 30);
    assert.equal(getNapAm(0, 0).napAmName, 'Hải Trung Kim');
    assert.equal(getNapAm(2, 2).napAmName, 'Lư Trung Hỏa');
    assert.equal(getNapAmByName('Giáp Dần').napAmName, 'Đại Khê Thủy');
    assert.equal(getNapAmByName('Bính Ngọ').napAmName, 'Thiên Hà Thủy');
    assert.equal(getNapAmByName('Ất Tỵ').napAmName, 'Phú Đăng Hỏa');
    assert.throws(() => getNapAm(0, 1), RangeError); // Giáp Sửu invalid polarity
  });

  it('Ma trận Tương Sinh / Tương Khắc 5x5 chính xác theo ngũ hành', () => {
    assert.equal(getElementRelation('moc', 'hoa').relation, 'tuong_sinh_xuat');
    assert.equal(getElementRelation('thuy', 'moc').relation, 'tuong_sinh_xuat');
    assert.equal(getElementRelation('moc', 'thuy').relation, 'tuong_sinh_nhap');
    assert.equal(getElementRelation('moc', 'tho').relation, 'khac_xuat');
    assert.equal(getElementRelation('moc', 'kim').relation, 'bi_khac');
    assert.equal(FIVE_ELEMENTS_MATRIX.kim.thuy.relation, 'tuong_sinh_xuat');
  });

  it('Trả về điểm cân bằng sạch (0-100) cho biểu đồ và gợi ý hành động khách quan', () => {
    const analysis = analyzeFiveElements({ year: 2026, month: 12, day: 12 });
    assert.equal(analysis.chartData.length, 5);
    assert.ok(analysis.balanceIndex >= 0 && analysis.balanceIndex <= 100);

    for (const key of NGU_HANH_ORDER) {
      const score = analysis.scores[key];
      assert.ok(Number.isInteger(score) && score >= 0 && score <= 100);
    }

    assert.ok(analysis.guidance.summary.length > 10);
    assert.ok(analysis.guidance.recommended.length >= 2);
    assert.ok(analysis.guidance.limit.length >= 2);
  });
});
