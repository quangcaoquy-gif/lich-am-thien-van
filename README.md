# Lịch Âm Thiên Văn Hiện Đại (PWA & Android Capacitor)

Ứng dụng Lịch Âm & Thiên Văn thuần Việt hoạt động **100% offline** (client-side), cố định múi giờ chuẩn Việt Nam **UTC+7**, được thiết kế theo phong cách tối giản Apple / Notion.

## Kiến trúc chính

- **`src/engine/`**: Lõi tính toán thiên văn & Âm lịch (Jean Meeus / Hồ Ngọc Đức):
  - `astronomy.ts`: Pha Mặt Trăng (độ chiếu sáng, tuổi trăng, góc pha SVG, khoảng cách km) và 24 Tiết khí theo kinh độ Mặt Trời từng 15°.
  - `lunarCalendar.ts`: Chuyển đổi hai chiều Dương ↔ Âm (1900–2100), Can Chi Năm/Tháng/Ngày/Giờ, 12 Giờ Hoàng Đạo/Hắc Đạo, 12 Trực, 28 Sao Nhị Thập Bát Tú.
  - `fiveElements.ts`: Lục Thập Hoa Giáp, Ngũ Hành Nạp Âm, ma trận Tương Sinh / Tương Khắc và điểm cân bằng năng lượng.
- **`src/services/nativeBridge.ts`**: Lớp trừu tượng cho thông báo nhắc lịch (`LocalNotifications` / Web Notification API) và lưu trữ dùng chung cho Android Widget (`Preferences` / `localStorage`).

## Lệnh phát triển & kiểm thử

```bash
npm install
npm run dev      # Chạy môi trường phát triển
npm test         # Chạy toàn bộ unit test lõi thiên văn & lịch âm (1900–2100)
npm run build    # Kiểm tra TypeScript + build bản Production PWA (Service Worker)
```

---

## Đóng gói ứng dụng sang Android (Capacitor APK)

Ứng dụng đã cấu hình sẵn `vite-plugin-pwa`, `manifest.webmanifest` và lớp `src/services/nativeBridge.ts` tương thích Capacitor. Để đóng gói thành ứng dụng Android (`.apk`):

### 1. Cài đặt Capacitor & các plugin native
```bash
npm install @capacitor/core @capacitor/local-notifications @capacitor/preferences
npm install -D @capacitor/cli @capacitor/android
```

### 2. Khởi tạo Capacitor & thêm nền tảng Android
```bash
npx cap init "Lịch Âm Thiên Văn" "vn.licham.thienvan" --web-dir dist
npx cap add android
```

### 3. Build web & đồng bộ sang Android project
Mỗi khi cập nhật mã nguồn React/Engine:
```bash
npm run build
npx cap sync android
```

### 4. Mở Android Studio & xuất file APK
```bash
npx cap open android
```
Trong Android Studio:
- Kiểm tra quyền thông báo trong `android/app/src/main/AndroidManifest.xml` (`POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM` nếu nhắc giờ cố định).
- Chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)** (hoặc chạy `./gradlew assembleRelease` trong thư mục `android/`).

### Lưu ý khi tích hợp Android Home Screen Widget
`syncWidgetSnapshot()` trong `src/services/nativeBridge.ts` ghi dữ liệu ngày hôm nay vào SharedPreferences group `group.licham.thienvan.widget` dưới key `today_widget_snapshot` (JSON gồm `solarDate`, `lunarDate`, `canChiDay`, `moonPhaseName`, `illumination`, `solarTerm`). Widget Android (`AppWidgetProvider`) chỉ cần đọc key này từ `SharedPreferences` là hiển thị đồng bộ hoàn toàn offline.
