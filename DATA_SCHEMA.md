# DATA_SCHEMA.md — Chuẩn cấu trúc dữ liệu JSON

Tài liệu này quy định cấu trúc dữ liệu cố định cho toàn bộ ứng dụng **Sổ Tay Quán Ngon** (web Vite/React và bản đóng gói Capacitor Android), làm chuẩn chung cho việc thêm dữ liệu mới, sao lưu/nhập JSON, đồng bộ Firebase và phát triển tính năng về sau.

---

## 1. Phạm vi áp dụng

| Nguồn / File | Kiểu dữ liệu gốc | Ghi chú |
| --- | --- | --- |
| `src/data/places.json` | `Place[]` | Danh sách quán khởi tạo mặc định (2 quán Thái Lab + 6 quán mẫu) |
| File sao lưu / nhập (`so-tay-quan-ngon.json`) | `Place[]` | Xuất ra và nhập lại từ UI; giữ nguyên định dạng mảng `Place` |
| Firebase RTDB (`<cloudUrl>/so_tay_quan_ngon.json`) | `{ updatedAt: number, places: Place[] }` | `updatedAt` là Unix timestamp (ms) lần đẩy gần nhất |

---

## 2. Cấu trúc đối tượng `Place` (Một quán)

| Trường | Kiểu JSON | Bắt buộc | Mặc định | Mô tả & Ràng buộc |
| --- | --- | --- | --- | --- |
| `id` | `string` | Có | — | Mã định danh duy nhất (VD: `"thai-lab-bac-son"`, `"sample-1"`, `"place-173..."`) |
| `name` | `string` | Có | — | Tên quán hiển thị (không được rỗng) |
| `category` | `string` | Có | `"Ăn sáng"` | Thuộc enum danh mục hợp lệ ở Mục 4 |
| `rating` | `number` | Có | `4.5` | Điểm đánh giá từ `1.0` đến `5.0` |
| `hours` | `string` | Không | `""` | Giờ mở cửa (VD: `"07:00 – 22:00 (Thứ 2 – CN)"`) |
| `address` | `string` | Có | — | Địa chỉ chi tiết (không được rỗng) |
| `direction` | `string` | Không | `""` | Ghi chú chỉ đường, chỗ đỗ xe, SĐT liên hệ |
| `note` | `string` | Không | `""` | Ghi chú món nên thử / lưu ý khi đi ăn |
| `coverId` | `string` | Có | `"pho"` | Ảnh bìa mẫu dự phòng thuộc enum `coverId` ở Mục 4 |
| `customCover` | `string` | Không | `""` | Đường dẫn ảnh nội bộ (`"assets/images/place-<id>.jpg"`), URL `https://...`, hoặc chuỗi nén `data:image/jpeg;base64,...` |
| `mapsUrl` | `string` | Không | `""` | Link Google Maps trực tiếp; nếu rỗng app tự tạo link tìm kiếm theo `name + address` |
| `favorite` | `boolean` | Có | `false` | Đánh dấu quán yêu thích |
| `createdAt` | `number` | Có | `Date.now()` | Unix timestamp (ms) dùng để sắp xếp `Mới thêm gần đây` |
| `isUserSeed` | `boolean` | Không | `false` | `true` với các quán chuẩn mặc định cần tự đồng bộ/cập nhật vào IndexedDB |
| `dataVersion` | `number` | Không | `1` | Số nguyên `>= 1`; dùng cùng `isUserSeed: true` để nâng cấp dữ liệu cũ trong IndexedDB |
| `menu` | `MenuItem[]` | Có | `[]` | Mảng các món ăn/đồ uống của quán (có thể rỗng `[]`) |

---

## 3. Cấu trúc đối tượng `MenuItem` (Từng món trong `menu`)

| Trường | Kiểu JSON | Bắt buộc | Mặc định | Mô tả & Ràng buộc |
| --- | --- | --- | --- | --- |
| `id` | `string` | Có | — | Mã định danh duy nhất trong thực đơn của quán (VD: `"bs-tl-1"`, `"item-173...-0"`) |
| `name` | `string` | Có | — | Tên món (không được rỗng; hỗ trợ tiền tố nhóm như `"[Matcha] Matcha latte"`) |
| `type` | `string` | Có | `"food"` | Loại món: `"food"` (Đồ ăn) hoặc `"drink"` (Đồ uống) |
| `price` | `number` | Có | `0` | Giá bán tính bằng VNĐ (số nguyên `>= 0`). Giá `0` hiển thị `"Chưa rõ giá"` và không tính vào giá trung bình |
| `signature` | `boolean` | Có | `false` | `true` nếu là món tủ; được ưu tiên lên top 3 trên thẻ quán và gắn nhãn `"Món tủ"` |
| `desc` | `string` | Không | `""` | Mô tả ngắn về hương vị / thành phần món (hiển thị trong danh sách và lightbox) |
| `photo` | `string` | Không | `""` | Đường dẫn ảnh nội bộ (`"assets/images/dish-<id>.jpg"`), URL `https://...`, hoặc `data:image/jpeg;base64,...` |

---

## 4. Các giá trị chuẩn (Enums), Phân loại giá & Quy ước ảnh

### 4.1. Danh mục quán (`category`)
Giá trị hợp lệ của `Place.category`:
- `"Ăn sáng"`
- `"Món nước"`
- `"Cơm / Trưa"`
- `"Nướng / Lẩu"`
- `"Cà phê / Trà"`
- `"Ăn vặt"`

*(Lưu ý: `"Tất cả"` chỉ dùng cho chip lọc trên UI, không lưu vào `Place.category`.)*

### 4.2. Ảnh bìa mặc định (`coverId`)
| `coverId` | Nhãn hiển thị | File ảnh tương ứng |
| --- | --- | --- |
| `"pho"` | Món nước | `assets/images/cover-pho.jpg` |
| `"cafe"` | Cà phê / Trà | `assets/images/cover-cafe.jpg` |
| `"bbq"` | Cơm / Nướng | `assets/images/cover-bbq.jpg` |
| `"snack"` | Ăn vặt / Bánh mì | `assets/images/cover-snack.jpg` |

### 4.3. Loại món (`MenuItem.type`)
- `"food"` — Đồ ăn
- `"drink"` — Đồ uống

### 4.4. Quy tắc lọc theo mức giá (`budget`)
Giá trung bình `avg` được tính trên các món có `price > 0`:
- `under40`: `avg < 40000`
- `40to80`: `40000 <= avg <= 80000`
- `over80`: `avg > 80000`
- Nếu quán chưa có món có giá (`avg === 0`), quán vẫn khớp mọi bộ lọc giá.

### 4.5. Quy ước lưu trữ & đặt tên ảnh
- Ảnh tĩnh đi kèm app đặt trong `public/assets/images/` (tham chiếu `"assets/images/<ten-file>.jpg"`) hoặc thư mục riêng theo quán `public/images/<ten-quan>/` (tham chiếu `"images/<ten-quan>/<ten-file>.jpg"`, không có dấu `/` ở đầu) để chạy đúng cả trên web subpath lẫn Capacitor Android (`base: './'`).
- Quy ước đặt tên:
  - Ảnh bìa preset: `cover-<coverId>.jpg`
  - Ảnh bìa quán: `place-<placeId>.jpg`
  - Ảnh món ăn: `dish-<itemId>.jpg`
- Ảnh người dùng tải lên trực tiếp từ UI được nén Canvas thành JPEG (`data:image/jpeg;base64,...`):
  - Ảnh bìa quán: tối đa `800×600`, chất lượng `0.78`
  - Ảnh món ăn: tối đa `320×320`, chất lượng `0.76`

---

## 5. Ví dụ JSON chuẩn đầy đủ

```json
{
  "id": "quan-mau-chuan",
  "name": "Quán Bún & Trà Thái Nguyên",
  "category": "Ăn sáng",
  "rating": 4.7,
  "hours": "06:30 – 21:00 (Thứ 2 – CN)",
  "address": "Số 88 Đường Hoàng Văn Thụ, P. Phan Đình Phùng, TP. Thái Nguyên",
  "direction": "Cách ngã tư 50m, có chỗ để xe máy miễn phí trước cửa",
  "note": "Nên thử bún bò đặc biệt và trà sen hạt dẻ.",
  "coverId": "pho",
  "customCover": "assets/images/place-quan-mau-chuan.jpg",
  "mapsUrl": "https://maps.google.com/?q=88+Hoang+Van+Thu+Thai+Nguyen",
  "favorite": true,
  "createdAt": 1796600000000,
  "isUserSeed": true,
  "dataVersion": 1,
  "menu": [
    {
      "id": "qmc-1",
      "name": "Bún bò đặc biệt",
      "type": "food",
      "price": 45000,
      "signature": true,
      "desc": "Đầy đủ bò tái, gân, chả cua và nước dùng ninh xương đậm vị.",
      "photo": "assets/images/dish-qmc-1.jpg"
    },
    {
      "id": "qmc-2",
      "name": "Trà sen hạt dẻ",
      "type": "drink",
      "price": 35000,
      "signature": false,
      "desc": "Trà thơm dịu nhẹ kết hợp hạt sen bùi thanh mát.",
      "photo": ""
    }
  ]
}
```
