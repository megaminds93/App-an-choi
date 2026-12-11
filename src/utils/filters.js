import { getPriceStats, matchesBudget, normalizeText } from './format';

const RANGE_REGEX =
  /(\d{1,2})\s*(?::\s*(\d{2})|[hH]\s*(\d{2})?)\s*[-–—~]\s*(\d{1,2})\s*(?::\s*(\d{2})|[hH]\s*(\d{2})?)/g;

function toMinutes(hourStr, colonMinStr, hMinStr) {
  const h = parseInt(hourStr, 10);
  const m = parseInt(colonMinStr ?? hMinStr ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  if (h < 0 || h > 24 || m < 0 || m > 59) return null;
  if (h === 24 && m !== 0) return null;
  return h * 60 + m;
}

/**
 * Parse an opening-hours string (e.g. "06:00 – 13:30, 17:00 – 21:30",
 * "18:00 – 02:00", "07h30 - 22h00", "24/7", "Cả ngày") into structured shifts.
 */
export function parseOpeningHours(hoursStr) {
  if (!hoursStr || typeof hoursStr !== 'string') {
    return { ranges: [], isAlwaysOpen: false };
  }

  const trimmed = hoursStr.trim();
  if (!trimmed) {
    return { ranges: [], isAlwaysOpen: false };
  }

  const norm = normalizeText(trimmed);
  const isAlwaysOpen =
    /(?:\b24\s*\/\s*7\b|\b24\s*\/\s*24\b|\b24\s*h\b|\bca ngay\b)/.test(norm);

  const ranges = [];
  RANGE_REGEX.lastIndex = 0;
  let match;
  while ((match = RANGE_REGEX.exec(trimmed)) !== null) {
    const startMinutes = toMinutes(match[1], match[2], match[3]);
    const endMinutes = toMinutes(match[4], match[5], match[6]);
    if (startMinutes === null || endMinutes === null) continue;
    ranges.push({
      startMinutes,
      endMinutes,
      overnight: endMinutes <= startMinutes,
    });
  }

  return { ranges, isAlwaysOpen };
}

/**
 * Determine current open/closed status from a place's hours string.
 */
export function getOpenStatus(hoursStr, now = new Date()) {
  const { ranges, isAlwaysOpen } = parseOpeningHours(hoursStr);

  if (isAlwaysOpen) {
    return { isOpen: true, label: 'Mở 24/7' };
  }

  if (ranges.length === 0) {
    return { isOpen: null, label: 'Chưa rõ giờ' };
  }

  const currentDate = now instanceof Date ? now : new Date(now);
  const nowMinutes = currentDate.getHours() * 60 + currentDate.getMinutes();

  const isOpen = ranges.some((shift) => {
    if (shift.overnight) {
      return nowMinutes >= shift.startMinutes || nowMinutes < shift.endMinutes;
    }
    return nowMinutes >= shift.startMinutes && nowMinutes < shift.endMinutes;
  });

  return isOpen ? { isOpen: true, label: 'Đang mở' } : { isOpen: false, label: 'Đóng cửa' };
}

/**
 * Return true if the place is confirmed open at the given time.
 */
export function isPlaceOpenNow(place, now = new Date()) {
  return getOpenStatus(place?.hours, now).isOpen === true;
}

/**
 * Filter and sort places using search, category, favorite, open-now, budget, and sort criteria.
 */
export function filterAndSortPlaces(
  places,
  {
    search = '',
    category = 'Tất cả',
    favOnly = false,
    openNowOnly = false,
    budget = 'all',
    sort = 'newest',
  } = {},
  now = new Date()
) {
  if (!Array.isArray(places)) return [];

  const q = normalizeText(search.trim());

  const list = places.filter((p) => {
    if (category && category !== 'Tất cả' && category !== 'all' && p.category !== category) {
      return false;
    }
    if (favOnly && !p.favorite) return false;
    if (openNowOnly && !isPlaceOpenNow(p, now)) return false;
    if (!matchesBudget(p, budget)) return false;

    if (q) {
      const inName = normalizeText(p.name).includes(q);
      const inAddr = normalizeText(p.address).includes(q);
      const inDir = normalizeText(p.direction).includes(q);
      const inCat = normalizeText(p.category).includes(q);
      const inMenu = (p.menu || []).some((m) => normalizeText(m.name).includes(q));
      if (!inName && !inAddr && !inDir && !inCat && !inMenu) return false;
    }
    return true;
  });

  const sorted = list.slice();
  if (sort === 'fav') {
    sorted.sort(
      (a, b) =>
        Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) ||
        (Number(b.rating) || 0) - (Number(a.rating) || 0)
    );
  } else if (sort === 'rating') {
    sorted.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  } else if (sort === 'price_asc') {
    sorted.sort((a, b) => getPriceStats(a).avg - getPriceStats(b).avg);
  } else if (sort === 'price_desc') {
    sorted.sort((a, b) => getPriceStats(b).avg - getPriceStats(a).avg);
  } else if (sort === 'newest') {
    sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  return sorted;
}
