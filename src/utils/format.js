import { COVER_PRESETS } from '../data/constants';

export function formatVND(amount) {
  const n = Number(amount) || 0;
  return n.toLocaleString('vi-VN') + 'đ';
}

export function formatDishPrice(amount) {
  const n = Number(amount) || 0;
  return n > 0 ? formatVND(n) : 'Chưa rõ giá';
}

export function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function normalizeCloudUrl(raw) {
  const clean = String(raw || '').trim().replace(/\/+$/, '');
  if (!clean.startsWith('https://')) return '';
  return clean;
}

export function getCoverSrc(coverId, customCover) {
  if (
    customCover &&
    typeof customCover === 'string' &&
    (customCover.startsWith('data:image/') ||
      customCover.startsWith('https://') ||
      customCover.startsWith('http://') ||
      customCover.startsWith('assets/') ||
      customCover.startsWith('./assets/') ||
      customCover.startsWith('images/') ||
      customCover.startsWith('./images/') ||
      customCover.startsWith('/'))
  ) {
    return customCover;
  }
  const found = COVER_PRESETS.find((c) => c.id === coverId);
  return found ? found.src : COVER_PRESETS[0].src;
}

export function getPriceStats(place) {
  const items = (place.menu || []).filter((m) => Number(m.price) > 0);
  if (items.length === 0) {
    return { min: 0, max: 0, avg: 0, label: 'Chưa có giá' };
  }
  const prices = items.map((m) => Number(m.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
  const label = min === max ? formatVND(min) : `${formatVND(min)} – ${formatVND(max)}`;
  return { min, max, avg, label };
}

export function matchesBudget(place, budgetFilter) {
  if (budgetFilter === 'all') return true;
  const { avg } = getPriceStats(place);
  if (avg === 0) return true;
  if (budgetFilter === 'under40') return avg < 40000;
  if (budgetFilter === '40to80') return avg >= 40000 && avg <= 80000;
  if (budgetFilter === 'over80') return avg > 80000;
  return true;
}
