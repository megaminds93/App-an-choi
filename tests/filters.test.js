import { describe, expect, it } from 'vitest';
import seedPlaces from '../src/data/places.json';
import {
  extractStreetOptions,
  extractStreetsFromAddress,
  extractVibeOptions,
  filterAndSortPlaces,
  getOpenStatus,
  isPlaceOpenNow,
  parseOpeningHours,
} from '../src/utils/filters';

function makeLocalTime(hour, minute = 0) {
  return new Date(2026, 11, 7, hour, minute, 0, 0);
}

describe('parseOpeningHours', () => {
  it('parses single-shift hours with day suffix and various dashes', () => {
    const enDash = parseOpeningHours('07:00 – 22:00 (Thứ 2 – CN)');
    expect(enDash).toEqual({
      isAlwaysOpen: false,
      ranges: [{ startMinutes: 420, endMinutes: 1320, overnight: false }],
    });

    const hyphen = parseOpeningHours('08:30 - 21:15');
    expect(hyphen.ranges).toEqual([{ startMinutes: 510, endMinutes: 1275, overnight: false }]);

    const emDash = parseOpeningHours('06:30 — 14:00');
    expect(emDash.ranges).toEqual([{ startMinutes: 390, endMinutes: 840, overnight: false }]);

    const hFormat = parseOpeningHours('07h30 - 22h00');
    expect(hFormat.ranges).toEqual([{ startMinutes: 450, endMinutes: 1320, overnight: false }]);
  });

  it('parses split-shift hours', () => {
    const res = parseOpeningHours('06:00 – 13:30, 17:00 – 21:30');
    expect(res.isAlwaysOpen).toBe(false);
    expect(res.ranges).toEqual([
      { startMinutes: 360, endMinutes: 810, overnight: false },
      { startMinutes: 1020, endMinutes: 1290, overnight: false },
    ]);
  });

  it('parses overnight shifts', () => {
    const res = parseOpeningHours('18:00 – 02:00');
    expect(res.isAlwaysOpen).toBe(false);
    expect(res.ranges).toEqual([{ startMinutes: 1080, endMinutes: 120, overnight: true }]);
  });

  it('detects 24/7 and Cả ngày as always open', () => {
    expect(parseOpeningHours('24/7').isAlwaysOpen).toBe(true);
    expect(parseOpeningHours('Mở cửa Cả ngày').isAlwaysOpen).toBe(true);
  });

  it('returns empty ranges for empty or unparseable strings', () => {
    expect(parseOpeningHours('')).toEqual({ ranges: [], isAlwaysOpen: false });
    expect(parseOpeningHours(null)).toEqual({ ranges: [], isAlwaysOpen: false });
    expect(parseOpeningHours('Liên hệ trước khi tới')).toEqual({
      ranges: [],
      isAlwaysOpen: false,
    });
  });
});

describe('getOpenStatus & isPlaceOpenNow', () => {
  it('handles single-shift boundaries accurately', () => {
    const hours = '07:00 – 22:00 (Thứ 2 – CN)';
    expect(getOpenStatus(hours, makeLocalTime(6, 59))).toEqual({
      isOpen: false,
      label: 'Đóng cửa',
    });
    expect(getOpenStatus(hours, makeLocalTime(7, 0))).toEqual({
      isOpen: true,
      label: 'Đang mở',
    });
    expect(getOpenStatus(hours, makeLocalTime(21, 59))).toEqual({
      isOpen: true,
      label: 'Đang mở',
    });
    expect(getOpenStatus(hours, makeLocalTime(22, 0))).toEqual({
      isOpen: false,
      label: 'Đóng cửa',
    });
  });

  it('handles split-shift hours (lunch open, mid-afternoon closed, dinner open)', () => {
    const hours = '06:00 – 13:30, 17:00 – 21:30';
    expect(getOpenStatus(hours, makeLocalTime(12, 0)).isOpen).toBe(true);
    expect(getOpenStatus(hours, makeLocalTime(14, 30)).isOpen).toBe(false);
    expect(getOpenStatus(hours, makeLocalTime(18, 0)).isOpen).toBe(true);
    expect(getOpenStatus(hours, makeLocalTime(22, 0)).isOpen).toBe(false);
  });

  it('handles overnight hours across midnight', () => {
    const hours = '18:00 – 02:00';
    expect(getOpenStatus(hours, makeLocalTime(23, 30)).isOpen).toBe(true);
    expect(getOpenStatus(hours, makeLocalTime(0, 45)).isOpen).toBe(true);
    expect(getOpenStatus(hours, makeLocalTime(1, 59)).isOpen).toBe(true);
    expect(getOpenStatus(hours, makeLocalTime(2, 0)).isOpen).toBe(false);
    expect(getOpenStatus(hours, makeLocalTime(15, 0)).isOpen).toBe(false);
  });

  it('handles 24/7, Cả ngày, and empty/unparseable hours', () => {
    expect(getOpenStatus('24/7', makeLocalTime(3, 0))).toEqual({
      isOpen: true,
      label: 'Mở 24/7',
    });
    expect(getOpenStatus('Cả ngày', makeLocalTime(4, 30))).toEqual({
      isOpen: true,
      label: 'Mở 24/7',
    });
    expect(getOpenStatus('', makeLocalTime(12, 0))).toEqual({
      isOpen: null,
      label: 'Chưa rõ giờ',
    });
    expect(getOpenStatus('Không cố định', makeLocalTime(12, 0))).toEqual({
      isOpen: null,
      label: 'Chưa rõ giờ',
    });
  });

  it('isPlaceOpenNow returns boolean strictly when open', () => {
    expect(isPlaceOpenNow({ hours: '06:30 – 14:00' }, makeLocalTime(10, 0))).toBe(true);
    expect(isPlaceOpenNow({ hours: '06:30 – 14:00' }, makeLocalTime(15, 0))).toBe(false);
    expect(isPlaceOpenNow({ hours: '' }, makeLocalTime(10, 0))).toBe(false);
  });
});

const FIXTURE_PLACES = [
  {
    id: 'fix-pho',
    name: 'Phở Bò Hà Thành',
    category: 'Món nước',
    rating: 4.8,
    hours: '06:00 – 13:30, 17:00 – 21:30',
    address: '45 Hoàng Văn Thụ',
    direction: 'Gần hiệu sách',
    favorite: true,
    createdAt: 1000,
    menu: [
      { id: 'f1', name: 'Phở tái chín', price: 30000 },
      { id: 'f2', name: 'Trà đá', price: 5000 },
    ],
  },
  {
    id: 'fix-lau',
    name: 'Nướng & Lẩu Phố Đêm',
    category: 'Nướng / Lẩu',
    rating: 4.5,
    hours: '16:30 – 23:30',
    address: '215 Bắc Kạn',
    direction: '',
    favorite: true,
    createdAt: 2000,
    menu: [
      { id: 'l1', name: 'Combo nướng', price: 220000 },
      { id: 'l2', name: 'Nước ngọt', price: 15000 },
    ],
  },
  {
    id: 'fix-cafe',
    name: 'Cà Phê Chiều',
    category: 'Cà phê / Trà',
    rating: 4.6,
    hours: '08:00 – 22:00',
    address: '10 Lương Ngọc Quyến',
    direction: '',
    favorite: false,
    createdAt: 3000,
    menu: [{ id: 'c1', name: 'Matcha Latte', price: 50000 }],
  },
];

describe('filterAndSortPlaces', () => {
  it('filters by openNowOnly using deterministic time', () => {
    // At 15:00: fix-pho (split-shift) and fix-lau (16:30+) are closed; fix-cafe is open
    const openAt15 = filterAndSortPlaces(
      FIXTURE_PLACES,
      { openNowOnly: true },
      makeLocalTime(15, 0)
    );
    expect(openAt15.map((p) => p.id)).toEqual(['fix-cafe']);

    // At 18:00: all 3 fixture places are open
    const openAt18 = filterAndSortPlaces(
      FIXTURE_PLACES,
      { openNowOnly: true },
      makeLocalTime(18, 0)
    );
    expect(openAt18).toHaveLength(3);
  });

  it('performs accent-insensitive search across name, address, and menu items', () => {
    const matchaRes = filterAndSortPlaces(seedPlaces, { search: 'matcha' });
    expect(matchaRes).toHaveLength(19);
    expect(matchaRes.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        'pha-luong-thai-nguyen',
        'la-tra-thai-nguyen',
        'liti-house',
        'the-an',
        'khau-may',
        'cello-tra-sua-matcha',
        'a-loi-tea-coffee',
        'la-charm',
        'diep-tra',
        'the-o-xin-chao',
        'aimee-matcha-and-tea',
        'detie-the-cottage',
        'sun-tea-cafe-cake',
        'hemm-tea-coffee',
        'lush-matcha-and-teahouse',
        'phe-la-thai-nguyen',
        'november-thai-nguyen',
        'layback-thai-nguyen',
        'thai-lab-bac-son',
      ])
    );

    const phoRes = filterAndSortPlaces(FIXTURE_PLACES, { search: 'pho' });
    expect(phoRes.map((p) => p.id)).toEqual(expect.arrayContaining(['fix-pho', 'fix-lau']));
  });

  it('filters by budget and category and favorite', () => {
    const under40 = filterAndSortPlaces(FIXTURE_PLACES, { budget: 'under40' });
    expect(under40.map((p) => p.id)).toEqual(['fix-pho']);

    const over80 = filterAndSortPlaces(FIXTURE_PLACES, { budget: 'over80' });
    expect(over80.map((p) => p.id)).toEqual(['fix-lau']);

    const favCafe = filterAndSortPlaces(seedPlaces, {
      category: 'Cà phê / Trà',
      favOnly: true,
    });
    expect(favCafe).toHaveLength(9);
  });

  it('sorts by rating, price_asc, price_desc, fav, and newest', () => {
    const byRating = filterAndSortPlaces(FIXTURE_PLACES, { sort: 'rating' });
    expect(byRating[0].id).toBe('fix-pho'); // 4.8

    const byPriceAsc = filterAndSortPlaces(FIXTURE_PLACES, { sort: 'price_asc' });
    expect(byPriceAsc[0].id).toBe('fix-pho'); // avg 17.5k

    const byPriceDesc = filterAndSortPlaces(FIXTURE_PLACES, { sort: 'price_desc' });
    expect(byPriceDesc[0].id).toBe('fix-lau'); // avg 117.5k

    const byFav = filterAndSortPlaces(FIXTURE_PLACES, { sort: 'fav' });
    expect(byFav[0].favorite).toBe(true);
    expect(byFav[0].rating).toBe(4.8);

    const byNewest = filterAndSortPlaces(seedPlaces, { sort: 'newest' });
    expect(byNewest).toHaveLength(21);
    expect(byNewest[0].id).toBe('pha-luong-thai-nguyen');
  });

  it('extracts streets accurately without matching ward names and filters by street & vibe', () => {
    expect(
      extractStreetsFromAddress(
        'Số 204 Đường Bắc Sơn, P. Hoàng Văn Thụ, TP. Thái Nguyên (Đối diện The King Hotel)'
      )
    ).toEqual(['Bắc Sơn']);

    expect(
      extractStreetsFromAddress(
        'CS1: 106 Đường Bắc Sơn, Phan Đình Phùng, Thái Nguyên • CS2: KĐT Hồ Xương Rồng (HRJR+47Q), Phan Đình Phùng, Thái Nguyên'
      )
    ).toEqual(['Bắc Sơn', 'Hồ Xương Rồng']);

    const streets = extractStreetOptions(seedPlaces);
    expect(streets.find((s) => s.label === 'Phan Bội Châu')?.count).toBe(4);
    expect(streets.find((s) => s.label === 'Bắc Sơn')?.count).toBe(5);

    const pbcPlaces = filterAndSortPlaces(seedPlaces, { street: 'Phan Bội Châu' });
    expect(pbcPlaces.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        'diep-tra',
        'the-o-xin-chao',
        'bep-mya-bo-nuong-pho-co',
        'november-thai-nguyen',
      ])
    );

    const vibes = extractVibeOptions(seedPlaces);
    expect(vibes.find((v) => v.key === 'open_247')?.count).toBe(1);

    const open247 = filterAndSortPlaces(seedPlaces, { vibe: 'open_247' });
    expect(open247.map((p) => p.id)).toEqual(['sun-tea-cafe-cake']);
  });
});
