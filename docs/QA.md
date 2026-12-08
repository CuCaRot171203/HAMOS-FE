# Kiểm tra portfolio HAMO$

Ngày: 23/10/2026. Windows, Node 20.20.2, npm; Chromium trong trình duyệt tích hợp.

## Kiểm tra tự động

- TypeScript, ESLint, ba content test và production build được chạy sau thay đổi.
- Test kiểm tra locale VI/EN đầy đủ, dữ liệu dự án concept còn lưu trong source và tương phản semantic text/background ở hai theme. Kiểm tra palette không phải chứng nhận accessibility toàn trang.

## Kiểm tra giao diện hiện tại

- Desktop 1440×1000 và mobile 390×844: section trải ngang viewport, không tràn ngang; navbar thu gọn góc phải dưới, logo riêng góc trái trên.
- Mô hình WebGL thật gồm lập trình viên và bốn màn hình; chỉ xuất hiện từ Kinh nghiệm. Đã xem mô hình ở sát góc trái dưới trên desktop và mobile; không chặn thao tác.
- Chọn Kỹ năng từ menu mobile đóng dialog và cuộn đúng anchor, cách mép trên khoảng 100px. Lenis hoạt động với anchor và dialog.
- Đổi VI/EN và sáng/tối cập nhật nội dung, metadata và vật liệu. Font, icon và logo là asset nội bộ. Ảnh lazy-load ngoài màn hình chưa tải không được xem là ảnh lỗi.
- Kinh nghiệm hiện tại FSS, các công ty cũ và học vấn dựa trên thông tin người dùng cung cấp. C4K PRODUCTION/2TLAB giữ ô chờ theo yêu cầu; không bịa ngày tháng hoặc tên khách hàng.
- Hero giữ ô chờ chân dung cạnh phần giới thiệu.
- Server sẵn có localhost:8080 được giữ nguyên.

## Chưa kiểm tra trực tiếp

- Reduced motion, mất WebGL context, GPU profiler, screen reader và zoom 200%.
- Cảm ứng trên thiết bị vật lý; Safari/Firefox. Kính có fallback blur/nền đặc cho trình duyệt không hỗ trợ SVG backdrop-filter.

## Giới hạn

- Ảnh chân dung, logo C4K PRODUCTION/2TLAB, email và social còn chờ bổ sung.
- Chunk Three.js khoảng 926 kB minified / 247 kB gzip, lazy-load riêng; có cảnh báo kích thước build.
- Lần cài dependency báo hai vấn đề high trong toolchain có sẵn (Vite/source-map-js). Không nâng cấp toàn bộ stack trong phạm vi thiết kế.
- Chưa triển khai backend, CMS, dashboard hoặc form liên hệ.

## Cập nhật hero và kính sáng

- Bỏ nhãn vai trò/HỒ SƠ ở hero; tiêu đề mới “Biến giấc mơ thành hiện thực” gồm hai dòng và đoạn giới thiệu nhận ý tưởng, hiện thực bằng code. Đồng bộ bản EN.
- Bố cục grid đưa nội dung lên cao, ô chân dung vuông 1:1. Kiểm tra DOM ở 1440px: 470×470; ở 360px: 320×320. Tiêu đề đúng hai dòng và không tràn ngang.
- Theme sáng tăng độ tương phản viền kính, phản chiếu, bóng tiếp xúc và bóng nâng; theme tối giữ nguyên các token kính và không nhận override sáng.
- Đã xem trực tiếp hero light/dark desktop và light mobile; không ghi nhận console error. Typecheck, lint, ba test và build đều đạt. Cảnh báo chunk Three.js lớn vẫn còn.
- Ảnh xác nhận theme sáng: `hero-light.png`.

## Kỹ năng theo ba khung toàn màn hình

- Frontend, Backend và Database & Cloud chia thành ba chương trong một viewport ghim theo cuộn; không chặn wheel/touch của trang. Nút chọn chương chuyển ngay và đồng bộ vị trí Lenis.
- Video người thật được lưu nội bộ, cắt 10 giây, không âm thanh, H.264 1600px; autoplay và loop, không có nút pause theo yêu cầu. Video ngoài khung dừng; reduced motion dùng poster. Nguồn: public/media/skills/SOURCES.md. Đây là stock footage minh họa.
- 26 kỹ năng có mô tả VI/EN: hover/focus để xem, click/chạm giữ mở, bấm lại/Escape/blur để đóng.
- Đã tìm và sửa wrapper bên trong canvas R3F chặn click: tất cả phần tử của scene overlay đều pointer-events none. Xác nhận nút Frontend và React nhận chạm qua vùng canvas trên mobile.
- Đã kiểm tra ba video có readyState 4, chỉ một video đang phát; kiểm tra cuộn PageDown từ Backend sang Cloud. Không có nút pause trong DOM, video có autoplay/loop.
- Desktop 1440×1000; mobile 390×844 và 360×640: không tràn ngang, khung nhỏ chuyển sang grid ba cột để tránh đè lên điều hướng. Tooltip React mở bằng chạm thực tại tọa độ trên mobile. Viewport landscape thấp cho phép cuộn nội dung khung.
- Thêm test bảo đảm mọi kỹ năng có mô tả và ba video/poster có định dạng đúng. Tổng bốn test tự động.
