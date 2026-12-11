export const STORAGE_KEY = 'so_tay_quan_ngon_v1';
export const BANNER_KEY = 'so_tay_quan_ngon_banner_dismissed';
export const CLOUD_URL_KEY = 'so_tay_quan_ngon_cloud_url';
export const DB_NAME = 'SoTayQuanNgonDB';
export const DB_STORE = 'kv';

export const COVER_PRESETS = [
  {
    id: 'pho',
    label: 'Món nước',
    src: 'assets/images/cover-pho.jpg',
  },
  {
    id: 'cafe',
    label: 'Cà phê / Trà',
    src: 'assets/images/cover-cafe.jpg',
  },
  {
    id: 'bbq',
    label: 'Cơm / Nướng',
    src: 'assets/images/cover-bbq.jpg',
  },
  {
    id: 'snack',
    label: 'Ăn vặt / Bánh mì',
    src: 'assets/images/cover-snack.jpg',
  },
];

export const CATEGORIES = [
  'Tất cả',
  'Ăn sáng',
  'Món nước',
  'Cơm / Trưa',
  'Nướng / Lẩu',
  'Cà phê / Trà',
  'Ăn vặt',
];

export const PLACE_CATEGORIES = CATEGORIES.filter((c) => c !== 'Tất cả');

export const BUDGET_OPTIONS = [
  { value: 'all', label: 'Mọi mức giá', pickerLabel: 'Thoải mái' },
  { value: 'under40', label: 'Bình dân (< 40k)', pickerLabel: 'Dưới 40k / món' },
  { value: '40to80', label: 'Tầm trung (40k – 80k)', pickerLabel: '40k – 80k / món' },
  { value: 'over80', label: 'Tụ tập (> 80k)', pickerLabel: 'Trên 80k / món' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới thêm gần đây' },
  { value: 'fav', label: 'Yêu thích trước' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
];

export const RATING_OPTIONS = [
  { value: '5', label: '5.0 ★ Tuyệt vời' },
  { value: '4.5', label: '4.5 ★ Rất ngon' },
  { value: '4', label: '4.0 ★ Ngon' },
  { value: '3.5', label: '3.5 ★ Khá ổn' },
  { value: '3', label: '3.0 ★ Bình thường' },
];
