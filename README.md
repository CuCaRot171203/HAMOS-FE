# HAMO$ — Digital Craftsman

Portfolio React 19, TypeScript, Vite, i18next, React Three Fiber và Lenis. Package manager: npm; giữ package-lock.json. Node đã kiểm tra: 20.20.2.

## Chạy dự án

```sh
npm ci
npm run dev
```

Mở http://localhost:8080. Dev và preview dùng strictPort 8080.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

## Cấu trúc và nội dung

- `src/pages/home/Home.tsx`: năm section Giới thiệu, Kinh nghiệm, Kỹ năng, Học vấn, Liên hệ. Section trải ngang viewport; nội dung theo grid responsive.
- `src/config/profile.ts`: dữ liệu kinh nghiệm, học vấn, logo và ảnh chân dung. Import ảnh rồi gán `portrait` để thay ô chờ trong hero. C4K PRODUCTION và 2TLAB có `logo: null` theo yêu cầu; import logo và gán khi có. Không tự thêm ngày làm việc hay khách hàng.
- `src/config/technologies.ts`: 26 công nghệ theo Frontend, Backend, Database & Cloud; icon Devicon được bundle nội bộ. VPS dùng biểu tượng máy chủ chung.
- `src/pages/home/sections/Skills.tsx` và `src/styles/skills-frames.css`: ba khung Kỹ năng toàn màn hình, ghim theo cuộn và chuyển cảnh theo chương. Nút chọn nhóm đổi cảnh tức thời, đồng bộ Lenis. Chip công nghệ mở mô tả khi hover/focus; click/chạm để giữ mở, bấm lại/Escape hoặc ra ngoài để đóng. Mô tả VI/EN trong `technologyDetails` của locale.
- `public/media/skills/`: ba video người thật, muted/autoplay/loop; chỉ phát khung đang hiện, dừng khi ra khỏi section hoặc ẩn tab. Reduced motion dùng poster tĩnh. Không có nút pause theo yêu cầu. Nguồn và cách thay video trong `SOURCES.md` cùng thư mục.
- `src/assets/brands/SOURCES.md`: nguồn logo chính thức đã tải vào repository.
- `src/config/navigation.ts`: năm anchor của navbar.
- `src/components/layout/Header.tsx`: navbar kính phía trên; khi cuộn thu về khoảng 35vw ở góc phải dưới. Màn hình hẹp chuyển sang menu dialog. Logo PNG riêng ở góc trái trên, 80px desktop và 60px mobile.
- `src/assets/images/LOGO.png`: logo gốc; favicon PNG và ICO trong `public/` được tạo từ cùng ảnh.
- `src/app/SmoothScroll.tsx`: Lenis với cuộn chuột mượt, anchor, khóa nền khi mở dialog và cleanup. Cảm ứng giữ hành vi native; reduced motion bỏ Lenis.
- `src/i18n/locales/vi.ts`, `en.ts`: nội dung VI/EN, accessible labels, title và metadata. Ngôn ngữ/theme được lưu lại.
- `src/config/contact.ts`: email và social; khi trống hiển thị trạng thái chờ cập nhật.
- `src/styles/tokens.css`: semantic colors light/dark. `immersive.css`: bố cục mới, kính, portrait và vị trí overlay. `liquid-glass.css` và `LiquidGlassDefs.tsx`: khúc xạ SVG, phản chiếu, viền sáng; fallback blur/nền đặc.
- `src/three/objects/DeveloperRig.tsx`: nhân vật ngồi gõ phím trước bốn màn hình, bàn, ghế, headset; geometry/material dùng chung, bàn phím instancing. Texture code tạo nội bộ.
- `src/three/config/scene.ts`, `hooks/useRigMotion.ts`: camera, palette, chuyển động theo section, parallax và thu nhỏ còn một nửa theo cuộn.
- `src/three/SceneStage.tsx`, `src/hooks/useCharacterVisible.ts`: mô hình chỉ xuất hiện từ Kinh nghiệm, cố định sát góc trái dưới, không chặn tương tác.
- `src/three/scene/CraftScene.tsx`: một canvas lazy-load, tối đa khoảng 60fps desktop/30fps mobile, DPR giới hạn; dừng khi tab ẩn/cảnh chưa xuất hiện. Reduced motion giữ cảnh tĩnh. Shadow map chỉ desktop. Có fallback khi WebGL lỗi/mất context.

Các component dự án concept cũ được giữ trong source để mở rộng sau; không nằm trong năm section hiện tại. Chưa có backend, CMS, dashboard hay form gửi liên hệ.

## Thiết kế và kiểm chứng

Đã đọc DESIGN.md. Theo yêu cầu cụ thể của chủ portfolio, dùng matcha–trắng–vàng, Be Vietnam Pro/IBM Plex Mono, Liquid Glass rõ hơn và mô hình lập trình viên nổi xuyên quá trình cuộn từ section hai. Thanh cuộn ẩn bằng CSS; bàn phím và cuộn native vẫn hoạt động.

Chi tiết kiểm tra và giới hạn: `docs/QA.md`. Vite có cảnh báo chunk Three.js lớn; chunk được tải riêng khỏi nội dung chính. Font và logo không cần dịch vụ ngoài khi chạy. Ảnh chân dung, hai logo chờ và thông tin liên hệ cần được bổ sung trước khi công bố.

## Dashboard routes and market widgets

Dashboard sections use `/dashboard`, `/work`, `/timeline`, and `/finance`. Old `/dashboard#overview`, `#tasks`, `#events`, and `#transactions` links are replaced with their canonical paths. Navigation uses browser history without remounting the sidebar; Back/Forward and modified link clicks keep their normal behavior. Vite dev/preview handles deep links. Production hosting must fall back to `index.html` for these four frontend paths, while forwarding `/api/*` to the backend (for nginx: `try_files $uri $uri/ /index.html;`).

The overview starts with Hanoi weather and seven-day FX, then a single Liquid Glass market panel: combined asset table at 2/3 width and colored heatmap at 1/3. All details open `HMDrawer`. Feature API and formatting code stays under `pages/dashboard/markets`; Redux owns market snapshots and live connection state. Heatmap colors indicate actual reported changes, never simulated ticks.

Run the backend on port 3000 for `/api/market/fx` and `/api/market/quotes`. FX is a daily reference series, stocks are DNSE one-minute candles polled every 30 seconds, gold is world spot USD/troy ounce refreshed every 15 seconds, and crypto uses Binance USDT ticker WebSockets (~1 second) with a 15-second REST fallback. Sources, units, timestamps and limits are available in the information Drawer. No credentials are required by these public endpoints. Do not label the stock feed tick-by-tick or the gold conversion a domestic SJC quote.

## Frontend design preview

Vite development enables a login-free design preview by default for `/dashboard`, `/work`, `/timeline` and `/finance`. It does not create an authenticated session or bypass backend authorization. Work, timeline and finance edits use a separate Redux slice in memory and disappear on refresh. Public weather and market APIs continue to work. The account Drawer offers the real login page instead of a logout action in preview.

To test real login during development, set `VITE_DESIGN_PREVIEW=false` in `.env.local` and restart Vite. `npm run build` always disables the preview regardless of this variable; production and protected backend APIs still require a real session.
