# HANDOFF.md — Trạng thái dự án Hôm nay ăn gìiiiiii

> Cập nhật: 2026-12-16 • Thư mục gốc: `d:\2. Gemini\App an choi`

## 1. Mục tiêu & Kiến trúc / Công nghệ chính
- **Dự án:** **Hôm nay ăn gìiiiiii** — sổ tay lưu quán ăn/uống Thái Nguyên kèm menu, giá, ảnh món, chỉ đường Google Maps, nhẩm tính hóa đơn và quay random.
- **Stack:** Vite 6 + React 18 + Tailwind CSS v3 + Vitest / Testing Library + PWA (`public/sw.js`, `public/manifest.json`), cấu hình `base: './'` sẵn sàng đóng gói Capacitor Android.
- **Lưu trữ & triển khai:** Dữ liệu mẫu trong `src/data/places.json` (đồng bộ vào IndexedDB theo `isUserSeed` + `dataVersion`), hỗ trợ Firebase sync tùy chọn; deploy Vercel tại `https://app-an-choi.vercel.app` (repo GitHub `megaminds93/App-an-choi`).
- **Dữ liệu hiện tại:** **10 quán** (tổng **435 món**), kiểm thử **23/23 tests pass**, `vite build` sạch:
  1. `Aimee — Matcha & Tea` (47 món, `dataVersion: 7`, cover + 45/45 ảnh nước & bánh)
  2. `DETIÉ The Cottage (Dulands)` (39 món, `dataVersion: 4`, cover + 31/39 ảnh món)
  3. `SUN — Tea · Cafe · Cake · Fast food` (53 món, `dataVersion: 2`, 24/7)
  4. `Hẻmm Tea & Coffee` (55 món)
  5. `LUSH — Matcha and Teahouse` (55 món)
  6. `Phê La — Thái Nguyên` (44 món)
  7. `Bếp MyA — Bò Nướng Phố Cổ` (25 món)
  8. `November — Tea & Dessert` (40 món)
  9. `Layback — Từ vùng trà đặc sản Thái Nguyên` (39 món, `dataVersion: 2`)
  10. `Thái Lab — Trà Thái Nguyên` (38 món)

## 2. Các file quan trọng vừa tạo / chỉnh sửa
- **Dữ liệu & Cache:**
  - `src/data/places.json` — dữ liệu chuẩn 10 quán theo `DATA_SCHEMA.md`.
  - `public/sw.js` — Service Worker ở `CACHE_NAME = 'so-tay-quan-ngon-v36'`, dùng chiến lược **Network-First (`cache: 'no-cache'`)** cho ảnh để ảnh ghi đè luôn làm mới.
  - Thư mục ảnh tối ưu JPEG (cover ≤ 1200px, ảnh món 900×900, quality 82): `public/images/{aimee,detie,sun,hemm,lush,phe-la,bep-mya,november,layback}/`.
- **Nâng cấp giao diện Lucian UX/UI (kèm MIT header):**
  - `src/styles/lucian-tokens.css` + `src/main.jsx` — bảng token `--ux-*` tông kem/cam đất/espresso và chế độ tối `[data-theme="dark"]` toàn app.
  - `src/components/ThemeToggle.jsx` + `src/styles/lucian-219.css` + `src/components/Header.jsx` — nút sáng/tối hiệu ứng lan tròn (`#219`).
  - `src/components/FilterBar.jsx` + `src/styles/lucian-039.css` — tab danh mục thanh pill trượt mượt (`#039`).
  - `src/components/EmptySearchState.jsx` + `src/styles/lucian-092.css` — màn hình không có kết quả tự tính số quán mở lại khi bỏ từng bộ lọc (`#092`).
  - `src/components/ToastContainer.jsx` + `src/styles/lucian-070.css` — toast xếp chồng, vuốt ngang/đóng `×`, thanh đếm ngược (`#070`).
- **UX Mobile & Phân quyền:**
  - `src/components/SheetHandle.jsx`, `src/styles/index.css`, `src/App.jsx` — khóa cuộn nền `.modal-open`, vuốt đóng bottom-sheet ổn định, chặn nút Back thoát đột ngột và hỏi xác nhận ở trang chủ.
  - `src/services/syncService.js` — `isLocalAdminHost()` chỉ mở nút quản trị (*Đồng bộ*, *Thêm/Sửa/Xóa quán*, *Sao lưu/Nhập JSON*, *Khôi phục mẫu*) trên `localhost`/`127.0.0.1`.
- **Kiểm thử:** `tests/filters.test.js` (14 tests) & `tests/app.test.jsx` (9 tests).

## 3. Lỗi đã xử lý & Quy tắc kỹ thuật bắt buộc giữ nguyên
- **Đã xử lý:**
  - Lỗi mobile vuốt bottom-sheet kéo nền theo, bấm `X` nháy/không đóng, vuốt Back thoát app ngay.
  - Lỗi ảnh ngoài thẻ hiện ảnh cũ do Service Worker cache cũ (đã chuyển ảnh sang Network-First + tăng `dataVersion` khi sửa quán).
  - Rủi ro khách truy cập web công khai sửa/xóa dữ liệu (đã khóa chỉ xem trên domain ngoài qua `isLocalAdminHost()`).
- **Quy tắc bắt buộc giữ nguyên:**
  - **Môi trường Node.js:** Máy chưa cài `node`/`git` toàn cục; khi chạy lệnh phải thêm Node portable (`C:\Users\ADMIN\.gemini\antigravity\brain\98230658-280e-411b-ab9a-ee4af2024463\scratch\node\node-v22.23.5-win-x64`) vào `$env:PATH` và gọi `npm.cmd` (không gọi `npm` do ExecutionPolicy của PowerShell 5.1).
  - **Đường dẫn ảnh:** Dùng đường dẫn tương đối không có `/` đầu (`"images/<quan>/<file>.jpg"`) để chạy đúng cả web subpath và Capacitor Android.
  - **Cập nhật dữ liệu quán:** Luôn tăng `dataVersion` của quán trong `src/data/places.json` + tăng `CACHE_NAME` trong `public/sw.js` sau mỗi lần sửa/thêm ảnh; giữ nguyên file gốc `n_g_h_m_nay_s_tay_qu_n_ngon.html`.
  - **Lucian UX/UI:** Giữ CSS thuần theo scope `.uNNN`, giữ comment bản quyền MIT ở đầu file và không phá vỡ nhãn/`aria-label` đang được test kiểm tra.
  - **Chế độ quản trị & UX mobile:** Không phá vỡ `isLocalAdminHost()`, `SheetHandle`, `.modal-open` và `popstate` guard.

## 4. Công việc đang làm dở & Bước tiếp theo cần làm ngay
- **Trạng thái hiện tại:** Không có tác vụ lỗi hay đang sửa dở — toàn bộ thay đổi local đã test pass (`23/23`) và build mới nhất vào `dist/` (preview chạy tại `http://127.0.0.1:4173/`).
- **Bước tiếp theo cần làm ngay:**
  1. **Đẩy code & deploy lên GitHub / Vercel** để bản web `https://app-an-choi.vercel.app` cập nhật đầy đủ giao diện Lucian UX/UI mới + 2 quán mới (**DETIÉ**, **Aimee**) + toàn bộ ảnh mới của **Layback / DETIÉ / Aimee**.
  2. **Kiểm tra trực quan thực tế trên điện thoại (375px)** với giao diện Lucian UX/UI mới (đặc biệt chế độ tối dark mode, hiệu ứng lan tròn, tab danh mục trượt và toast xếp chồng).
  3. *(Tùy chọn)* Bổ sung nốt ảnh còn thiếu (VD: 8 món còn lại của **DETIÉ**, ảnh món các quán cũ) và nghiên cứu tính năng **đóng góp ảnh/thông tin món từ máy khách gửi về máy chủ duyệt**.
