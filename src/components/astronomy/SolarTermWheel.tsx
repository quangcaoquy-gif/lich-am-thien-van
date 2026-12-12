import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import {
  SOLAR_TERMS,
  getSolarTermInfo,
  getYearSolarTerms,
  toVietnamDateTime,
} from '../../engine';
import { NGU_HANH_MAP } from '../../theme/elements';
import { BentoCard } from '../ui/BentoCard';

const SOLAR_TERM_SCIENCE: Record<number, string> = {
  0: 'Xuân phân: Mặt Trời qua xích đạo thiên cầu (0°), ngày và đêm dài bằng nhau tại mọi vĩ độ.',
  1: 'Thanh minh: Bức xạ Mặt Trời tăng nhanh ở bán cầu Bắc, không khí ấm và độ ẩm ổn định.',
  2: 'Cốc vũ: Lượng mưa xuân gia tăng rõ rệt, thuận lợi cho giai đoạn sinh trưởng cây trồng.',
  3: 'Lập hạ: Bắt đầu mùa hạ thiên văn; góc chiếu Mặt Trời cao hơn, nhiệt độ tăng dần.',
  4: 'Tiểu mãn: Mưa rào đầu hạ xuất hiện nhiều, dòng chảy sông suối bắt đầu dồi dào.',
  5: 'Mang chủng: Gió mùa Tây Nam hoạt động mạnh hơn ở khu vực nhiệt đới, mưa ẩm tăng.',
  6: 'Hạ chí: Mặt Trời đạt độ cao cực đại ở chí tuyến Bắc (90°), ngày dài nhất trong năm.',
  7: 'Tiểu thử: Nhiệt độ không khí tiếp tục tích lũy cao, bức xạ nhiệt mặt đất mạnh.',
  8: 'Đại thử: Giai đoạn nắng nóng và đối lưu khí quyển mạnh nhất trong chu kỳ mùa hạ.',
  9: 'Lập thu: Bức xạ Mặt Trời bắt đầu suy giảm ở bán cầu Bắc, đánh dấu chuyển pha sang thu.',
  10: 'Xử thử: Đợt nóng cuối hạ giảm dần, biên độ nhiệt ngày–đêm bắt đầu mở rộng.',
  11: 'Bạch lộ: Nhiệt độ ban đêm hạ thấp đủ để hơi ẩm ngưng tụ thành sương sớm.',
  12: 'Thu phân: Mặt Trời qua xích đạo thiên cầu hướng về Nam (180°), ngày và đêm cân bằng.',
  13: 'Hàn lộ: Khối không khí lạnh lục địa tăng cường, không khí khô và se lạnh hơn.',
  14: 'Sương giáng: Hơi ẩm bề mặt giảm mạnh, sương đêm lạnh xuất hiện ở vùng núi cao.',
  15: 'Lập đông: Chuyển sang mùa đông thiên văn; gió mùa Đông Bắc gia tăng tần suất.',
  16: 'Tiểu tuyết: Nhiệt độ giảm sâu ở vĩ độ trung bình và cao, ánh sáng ban ngày ngắn dần.',
  17: 'Đại tuyết: Góc nhập xạ Mặt Trời xuống thấp, không khí lạnh hoạt động ổn định.',
  18: 'Đông chí: Mặt Trời ở chí tuyến Nam (270°), ngày ngắn nhất và đêm dài nhất ở Bắc bán cầu.',
  19: 'Tiểu hàn: Nhiệt tích lũy mặt đất tiếp tục giảm, bước vào giai đoạn lạnh sâu.',
  20: 'Đại hàn: Thời điểm lạnh nhất trung bình năm tại khu vực Đông Á và miền Bắc Việt Nam.',
  21: 'Lập xuân: Khởi đầu chu kỳ mùa xuân thiên văn (315°), thời lượng chiếu sáng tăng rõ.',
  22: 'Vũ thủy: Không khí ấm ẩm bắt đầu đẩy lùi khối lạnh khô, xuất hiện mưa xuân nhẹ.',
  23: 'Kinh trập: Nhiệt độ đất tăng nhanh, đánh thức hệ sinh thái sau giai đoạn ngủ đông.',
};

export const SolarTermWheel: React.FC = React.memo(() => {
  const vnToday = useMemo(() => toVietnamDateTime(new Date()), []);
  const currentInfo = useMemo(() => getSolarTermInfo(new Date()), []);
  const yearTerms = useMemo(() => getYearSolarTerms(vnToday.year), [vnToday.year]);

  const [selectedIndex, setSelectedIndex] = useState<number>(currentInfo.currentTerm.index);

  const selectedTerm = useMemo(
    () => yearTerms.find((t) => t.index === selectedIndex) ?? yearTerms[0],
    [yearTerms, selectedIndex]
  );

  const cx = 110;
  const cy = 110;
  const outerR = 88;
  const innerR = 54;

  const lonToRad = (lonDeg: number) => (((lonDeg - 90) * Math.PI) / 180);

  const earthRad = lonToRad(currentInfo.solarLongitudeDeg);
  const earthX = cx + outerR * Math.cos(earthRad);
  const earthY = cy + outerR * Math.sin(earthRad);

  const stepTerm = (delta: number) => {
    setSelectedIndex((prev) => (prev + delta + 24) % 24);
  };

  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <BentoCard delay={0.05} className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-leaf/15 text-leaf">
            <Compass className="h-4 w-4" />
          </span>
          <h2 className="truncate text-[14.5px] font-extrabold text-ink-primary">
            Bánh xe 24 Tiết khí ({vnToday.year})
          </h2>
        </div>

        <span className="num-tabular clay-subtle rounded-full px-2.5 py-0.5 text-[11px] font-bold text-ink-secondary">
          λ ≈ {currentInfo.solarLongitudeDeg.toFixed(1)}°
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-[216px_1fr] sm:items-center">
        {/* Interactive 24-node Orbit SVG */}
        <div className="flex items-center justify-center rounded-[22px] clay-subtle p-2">
          <svg
            viewBox="0 0 220 220"
            className="h-[208px] w-[208px] overflow-visible"
            role="img"
            aria-label="Bánh xe 24 tiết khí theo kinh độ Mặt Trời"
          >
            {[
              { label: 'Xuân', start: 315, end: 405, color: NGU_HANH_MAP.moc.hex, mid: 0 },
              { label: 'Hạ', start: 45, end: 135, color: NGU_HANH_MAP.hoa.hex, mid: 90 },
              { label: 'Thu', start: 135, end: 225, color: NGU_HANH_MAP.kim.hex, mid: 180 },
              { label: 'Đông', start: 225, end: 315, color: NGU_HANH_MAP.thuy.hex, mid: 270 },
            ].map((q) => {
              const rArc = 70;
              const sRad = lonToRad(q.start);
              const eRad = lonToRad(q.end);
              const x1 = cx + rArc * Math.cos(sRad);
              const y1 = cy + rArc * Math.sin(sRad);
              const x2 = cx + rArc * Math.cos(eRad);
              const y2 = cy + rArc * Math.sin(eRad);
              const lRad = lonToRad(q.mid);
              const lx = cx + 42 * Math.cos(lRad);
              const ly = cy + 42 * Math.sin(lRad);

              return (
                <g key={q.label}>
                  <path
                    d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rArc} ${rArc} 0 0 1 ${x2.toFixed(
                      1
                    )} ${y2.toFixed(1)}`}
                    fill="none"
                    stroke={q.color}
                    strokeOpacity={0.34}
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    className="font-serif-vn text-[10px] font-bold"
                    style={{ fill: q.color }}
                  >
                    {q.label}
                  </text>
                </g>
              );
            })}

            <circle
              cx={cx}
              cy={cy}
              r={outerR}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.18}
              strokeWidth={1.2}
            />
            <circle
              cx={cx}
              cy={cy}
              r={innerR}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.1}
              strokeWidth={0.9}
              strokeDasharray="2 3"
            />

            {/* 3D Warm Sun Core */}
            <circle cx={cx} cy={cy} r={12} fill="#F2A93B" fillOpacity={0.22} />
            <circle cx={cx} cy={cy} r={6} fill="#F2A93B" stroke="#FFFDF8" strokeWidth={1.2} />

            {SOLAR_TERMS.map((term) => {
              const rad = lonToRad(term.longitudeDeg);
              const x = cx + outerR * Math.cos(rad);
              const y = cy + outerR * Math.sin(rad);
              const isSelected = term.index === selectedIndex;
              const isCurrent = term.index === currentInfo.currentTerm.index;
              const elColor = NGU_HANH_MAP[term.seasonElement].hex;

              return (
                <g
                  key={term.index}
                  onClick={() => setSelectedIndex(term.index)}
                  className="cursor-pointer"
                >
                  <circle cx={x} cy={y} r={9} fill="transparent" />

                  {isSelected && (
                    <circle cx={x} cy={y} r={8.5} fill={elColor} fillOpacity={0.25} />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 5 : term.isPrincipal ? 3.5 : 2.5}
                    fill={isSelected || isCurrent ? elColor : 'currentColor'}
                    fillOpacity={isSelected || isCurrent ? 1 : 0.42}
                    stroke="var(--bg-card)"
                    strokeWidth={isSelected ? 1.5 : 0.9}
                  />
                </g>
              );
            })}

            <line
              x1={cx}
              y1={cy}
              x2={earthX}
              y2={earthY}
              stroke="#D95338"
              strokeOpacity={0.5}
              strokeWidth={1.3}
              strokeDasharray="2.5 2.5"
            />
            <circle cx={earthX} cy={earthY} r={6} fill="#D95338" fillOpacity={0.22} />
            <circle cx={earthX} cy={earthY} r={3.2} fill="#D95338" stroke="#FFFDF8" strokeWidth={1} />
          </svg>
        </div>

        {/* Selected Solar Term Inspector */}
        {selectedTerm && (
          <div className="flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: NGU_HANH_MAP[selectedTerm.seasonElement].hex,
                    }}
                  />
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.05em] text-ink-secondary">
                    {selectedTerm.isPrincipal ? 'Trung khí' : 'Tiết khí'} · {selectedTerm.longitudeDeg}°
                  </span>
                  {selectedTerm.index === currentInfo.currentTerm.index && (
                    <span className="rounded-full bg-[#D95338]/15 px-2 py-0.5 text-[9.5px] font-extrabold text-[#B83B24] dark:text-[#FFE6A7]">
                      Hiện tại
                    </span>
                  )}
                </div>

                <h3 className="font-serif-vn mt-1 text-[19px] font-bold tracking-tight text-ink-primary">
                  {selectedTerm.name}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94, y: 2 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  onClick={() => stepTerm(-1)}
                  aria-label="Tiết khí trước"
                  className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
                >
                  <ChevronLeft className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94, y: 2 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  onClick={() => stepTerm(1)}
                  aria-label="Tiết khí sau"
                  className="clay-button flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary"
                >
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            <div className="rounded-2xl clay-subtle px-3.5 py-2.5 text-[12px]">
              <span className="text-ink-secondary">Giao tiết: </span>
              <span className="num-tabular font-extrabold text-ink-primary">
                {pad2(selectedTerm.vietnamTime.day)}/{pad2(selectedTerm.vietnamTime.month)}/
                {selectedTerm.vietnamTime.year} · {selectedTerm.timeStr}
              </span>
              <span className="text-[10.5px] text-ink-secondary"> (UTC+7)</span>
            </div>

            <p className="text-[12.5px] leading-relaxed text-ink-secondary">
              {SOLAR_TERM_SCIENCE[selectedTerm.index]}
            </p>
          </div>
        )}
      </div>
    </BentoCard>
  );
});
