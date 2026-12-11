import { DB_NAME, DB_STORE, STORAGE_KEY } from '../data/constants';

export function openAppDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

export async function idbGet(key) {
  const db = await openAppDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readonly');
    const req = tx.objectStore(DB_STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbSet(key, val) {
  const db = await openAppDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const REMOVED_SAMPLE_IDS = new Set([
  'sample-1',
  'sample-2',
  'sample-3',
  'sample-4',
  'sample-5',
  'sample-6',
  'thai-lab-ho-xuong-rong',
]);

export async function loadLocalPlaces(seedPlaces) {
  let places = null;
  let loadedLocal = false;

  try {
    const stored = await idbGet(STORAGE_KEY);
    if (Array.isArray(stored)) {
      places = stored;
      loadedLocal = true;
    }
  } catch (e) {
    // Fallback to localStorage below
  }

  if (!loadedLocal) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          places = parsed;
          loadedLocal = true;
          idbSet(STORAGE_KEY, parsed).catch(() => {});
        }
      }
    } catch (e) {
      // Ignore storage error
    }
  }

  if (!loadedLocal || !places) {
    return JSON.parse(JSON.stringify(seedPlaces));
  }

  let changed = false;
  const cleaned = places.filter((p) => !REMOVED_SAMPLE_IDS.has(p?.id));
  if (cleaned.length !== places.length) {
    places = cleaned;
    changed = true;
  }

  const userSeeds = seedPlaces.filter((s) => s.isUserSeed);
  userSeeds.forEach((seed) => {
    const idx = places.findIndex((p) => p.id === seed.id);
    if (idx === -1) {
      places.unshift(JSON.parse(JSON.stringify(seed)));
      changed = true;
    } else if ((places[idx].dataVersion || 1) < (seed.dataVersion || 1)) {
      places[idx] = { ...places[idx], ...JSON.parse(JSON.stringify(seed)) };
      changed = true;
    }
  });

  if (changed) {
    saveLocalPlaces(places);
  }

  return places;
}

export function saveLocalPlaces(places) {
  idbSet(STORAGE_KEY, places).catch(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
    } catch (e) {
      // Ignore quota errors
    }
  });
}

export async function pushPlacesToCloud(cloudUrl, places) {
  if (!cloudUrl) return false;
  const res = await fetch(`${cloudUrl}/so_tay_quan_ngon.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updatedAt: Date.now(), places }),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return true;
}

export async function pullPlacesFromCloud(cloudUrl) {
  if (!cloudUrl) return { status: 'noop' };
  const res = await fetch(`${cloudUrl}/so_tay_quan_ngon.json`);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (data && Array.isArray(data.places)) {
    return { status: 'data', places: data.places };
  }
  if (data === null) {
    return { status: 'empty' };
  }
  return { status: 'noop' };
}

export function exportPlacesJson(places) {
  const blob = new Blob([JSON.stringify(places, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'so-tay-quan-ngon.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedPlacesJson(text) {
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) throw new Error('Invalid format');
  const valid = parsed.filter((p) => p && typeof p.name === 'string' && typeof p.address === 'string');
  if (valid.length === 0) throw new Error('Empty');

  return valid.map((p, idx) => ({
    id: p.id || `imported-${Date.now()}-${idx}`,
    name: p.name,
    category: p.category || 'Ăn sáng',
    rating: Number(p.rating) || 4.5,
    hours: p.hours || '',
    address: p.address,
    direction: p.direction || '',
    note: p.note || '',
    coverId: p.coverId || 'pho',
    customCover: p.customCover || '',
    mapsUrl: p.mapsUrl || '',
    favorite: Boolean(p.favorite),
    createdAt: p.createdAt || Date.now(),
    ...(p.isUserSeed ? { isUserSeed: true } : {}),
    ...(p.dataVersion ? { dataVersion: Number(p.dataVersion) } : {}),
    menu: Array.isArray(p.menu) ? p.menu : [],
  }));
}
