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

const KNOWN_STREET_PATTERNS = [
  { key: 'phan boi chau', label: 'Phan Bội Châu' },
  { key: 'bac son', label: 'Bắc Sơn' },
  { key: 'minh cau', label: 'Minh Cầu' },
  { key: 'dong quang', label: 'Đồng Quang' },
  { key: 'luong ngoc quyen', label: 'Lương Ngọc Quyến' },
  { key: 'hoang van thu', label: 'Hoàng Văn Thụ' },
  { key: 'viet bac', label: 'Việt Bắc' },
  { key: 'van cao', label: 'Văn Cao' },
  { key: 'bac kan', label: 'Bắc Kạn' },
  { key: 'cach mang thang 8', label: 'CMT8' },
  { key: 'ho xuong rong', label: 'Hồ Xương Rồng' },
  { key: 'quang trung', label: 'Quang Trung' },
  { key: 'thinh dan', label: 'Thịnh Đán' },
  { key: 'z115', label: 'Z115' },
  { key: 'ga thai nguyen', label: 'Ga Thái Nguyên' },
];

/**
 * Extract clean street/area labels from a place's address string (supports multi-branch "•" addresses).
 * Strips ward/city prefixes so "P. Hoàng Văn Thụ" does not get mistaken for "Đường Hoàng Văn Thụ".
 */
export function extractStreetsFromAddress(address) {
  if (!address || typeof address !== 'string') return [];

  const branches = address.split(/\s*[•;|]\s*/);
  const found = [];
  const seen = new Set();

  for (const rawBranch of branches) {
    const clean = rawBranch
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b(?:CS|CN)\s*\d+\s*:/gi, ' ')
      .replace(/,\s*(?:P\.|Phường|Q\.|Quận|TP\.|Thành phố|Tỉnh)\b[^,]*/gi, ' ')
      .trim();

    if (!clean) continue;

    // Prefer explicit "Đường / Phố / KĐT ..." segment first
    const explicitMatch = clean.match(
      /(?:Đường|Phố|KĐT)\s+([^,]+?)(?=\s*(?:,|$))/i
    );
    const candidate = explicitMatch ? explicitMatch[1] : clean.split(',')[0];
    const normCandidate = normalizeText(candidate);

    let matchedKnown = false;
    for (const s of KNOWN_STREET_PATTERNS) {
      if (normCandidate.includes(s.key)) {
        if (!seen.has(s.label)) {
          seen.add(s.label);
          found.push(s.label);
        }
        matchedKnown = true;
        break;
      }
    }

    if (!matchedKnown) {
      // Fallback: check known patterns against cleaned string (still ward-stripped)
      const normClean = normalizeText(clean);
      for (const s of KNOWN_STREET_PATTERNS) {
        if (normClean.includes(s.key)) {
          if (!seen.has(s.label)) {
            seen.add(s.label);
            found.push(s.label);
          }
          matchedKnown = true;
          break;
        }
      }
    }

    if (!matchedKnown && explicitMatch) {
      const label = explicitMatch[1]
        .replace(/\s+\d+[A-Za-z]?$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (label.length >= 3 && !seen.has(label)) {
        seen.add(label);
        found.push(label);
      }
    }
  }

  return found;
}

/**
 * Extract street/area filter chips with counts from the current places list.
 */
export function extractStreetOptions(places) {
  if (!Array.isArray(places)) return [];
  const counts = new Map();

  for (const place of places) {
    const streets = extractStreetsFromAddress(place?.address);
    for (const street of streets) {
      counts.set(street, (counts.get(street) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'vi'));
}

export const VIBE_TAGS = [
  {
    key: 'matcha',
    label: 'Matcha',
    match: (p, text) => text.includes('matcha'),
  },
  {
    key: 'coldbrew',
    label: 'Cold Brew',
    match: (p, text) => text.includes('cold brew') || text.includes('coldbrew'),
  },
  {
    key: 'tra_hoa_qua',
    label: 'Trà hoa quả',
    match: (p, text) =>
      text.includes('tra hoa qua') ||
      text.includes('tra trai cay') ||
      text.includes('trai cay') ||
      text.includes('hoa qua'),
  },
  {
    key: 'tra_sua',
    label: 'Trà sữa',
    match: (p, text) =>
      text.includes('tra sua') || text.includes('o long') || text.includes('olong'),
  },
  {
    key: 'banh_ngot',
    label: 'Bánh ngọt',
    match: (p, text) =>
      text.includes('cheesecake') ||
      text.includes('tiramisu') ||
      text.includes('croissant') ||
      text.includes('cake') ||
      text.includes('banh ngot'),
  },
  {
    key: 'ca_phe',
    label: 'Cà phê',
    match: (p, text) =>
      text.includes('ca phe') ||
      text.includes('cafe') ||
      text.includes('coffee') ||
      text.includes('espresso'),
  },
  {
    key: 'an_no',
    label: 'Đồ ăn / Nướng',
    match: (p, text) =>
      ['Nướng / Lẩu', 'Cơm / Trưa', 'Món nước', 'Ăn sáng', 'Ăn vặt'].includes(p.category) ||
      text.includes('bo nuong') ||
      text.includes('fast food'),
  },
  {
    key: 'open_247',
    label: 'Mở 24/7',
    match: (p) => parseOpeningHours(p?.hours).isAlwaysOpen,
  },
];

function buildPlaceSearchBlob(place) {
  const menuNames = (place?.menu || []).map((m) => m?.name || '').join(' ');
  return normalizeText(
    `${place?.name || ''} ${place?.note || ''} ${place?.direction || ''} ${menuNames}`
  );
}

/**
 * Check if a place matches the selected vibe/taste tag key.
 */
export function placeMatchesVibe(place, vibeKey) {
  if (!vibeKey) return true;
  const tag = VIBE_TAGS.find((t) => t.key === vibeKey);
  if (!tag) return true;
  return tag.match(place, buildPlaceSearchBlob(place));
}

/**
 * Extract vibe/taste filter chips with counts from the current places list.
 */
export function extractVibeOptions(places) {
  if (!Array.isArray(places)) return [];
  const blobs = places.map((p) => ({ place: p, blob: buildPlaceSearchBlob(p) }));

  return VIBE_TAGS.map((tag) => ({
    key: tag.key,
    label: tag.label,
    count: blobs.filter(({ place, blob }) => tag.match(place, blob)).length,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'vi'));
}

/**
 * Filter and sort places using search, category, favorite, open-now, budget, street, vibe, and sort criteria.
 */
export function filterAndSortPlaces(
  places,
  {
    search = '',
    category = 'Tất cả',
    favOnly = false,
    openNowOnly = false,
    budget = 'all',
    street = '',
    vibe = '',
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
    if (street && !extractStreetsFromAddress(p.address).includes(street)) return false;
    if (vibe && !placeMatchesVibe(p, vibe)) return false;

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
