import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { CLOUD_URL_KEY } from '../data/constants';
import { normalizeCloudUrl } from '../utils/format';
import { compressImageFile } from '../utils/image';
import {
  loadLocalPlaces,
  pullPlacesFromCloud,
  pushPlacesToCloud,
  saveLocalPlaces,
} from '../utils/storage';
import {
  getDefaultBookId,
  getFirebaseStorage,
  getFirestoreDb,
  isFirebaseConfigured,
} from './firebase';

const RTDB_POLL_INTERVAL_MS = 30000;
const FALLBACK_SHARE_BASE_URL = 'https://ten-web-cua-ban.netlify.app/';

function resolveBookId(bookId) {
  const clean = typeof bookId === 'string' ? bookId.trim() : '';
  return clean || getDefaultBookId();
}

function getBaseShareUrl() {
  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    window.location.origin !== 'null' &&
    !window.location.origin.startsWith('file:')
  ) {
    return `${window.location.origin}${window.location.pathname || '/'}`;
  }
  return FALLBACK_SHARE_BASE_URL;
}

/**
 * Return true when the app is running on the owner's local machine.
 * Hosted deployments (e.g., Vercel or LAN IPs) default to read-only viewer mode.
 */
export function isLocalAdminHost(loc) {
  try {
    const locationObj = loc || (typeof window !== 'undefined' ? window.location : null);
    if (!locationObj) return true;
    const protocol = String(locationObj.protocol || '').toLowerCase();
    if (protocol === 'file:') return true;
    const hostname = String(locationObj.hostname || '').toLowerCase();
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '[::1]'
    );
  } catch (e) {
    return false;
  }
}

/**
 * Read active share / sync parameters from the URL query string and localStorage.
 */
export function getShareContext() {
  let bookId = getDefaultBookId();
  let legacyCloudUrl = '';
  let readOnlyMode = !isLocalAdminHost();

  try {
    const search = typeof window !== 'undefined' ? window.location?.search || '' : '';
    const params = new URLSearchParams(search);

    if (params.get('mode') === 'view') {
      readOnlyMode = true;
    }

    const paramBook = params.get('book');
    if (typeof paramBook === 'string' && paramBook.trim()) {
      bookId = paramBook.trim();
    }

    const paramCloud = normalizeCloudUrl(params.get('cloud'));
    if (paramCloud) {
      legacyCloudUrl = paramCloud;
    }
  } catch (e) {
    // Ignore URL parsing issues
  }

  if (!legacyCloudUrl) {
    try {
      const savedCloud =
        typeof localStorage !== 'undefined' ? localStorage.getItem(CLOUD_URL_KEY) : '';
      legacyCloudUrl = normalizeCloudUrl(savedCloud);
    } catch (e) {
      // Ignore storage read issues
    }
  }

  return { bookId, legacyCloudUrl, readOnlyMode };
}

/**
 * Determine the active sync backend mode.
 */
export function getSyncMode(legacyCloudUrl) {
  if (isFirebaseConfigured()) return 'firestore';
  if (typeof legacyCloudUrl === 'string' && legacyCloudUrl.trim()) return 'rtdb';
  return 'local';
}

/**
 * Load local places immediately and subscribe to Firestore or legacy RTDB updates.
 * Returns a synchronous cleanup function.
 */
export function subscribePlaces({
  bookId,
  legacyCloudUrl = '',
  seedPlaces = [],
  readOnlyMode = false,
  onPlacesChange,
  onSyncStatus,
}) {
  let active = true;
  let unsubscribeFirestore = null;
  let pollInterval = null;

  const targetBookId = resolveBookId(bookId);
  const cleanLegacyUrl = normalizeCloudUrl(legacyCloudUrl);
  const db = isFirebaseConfigured() ? getFirestoreDb() : null;

  (async () => {
    let localPlaces = [];
    try {
      localPlaces = await loadLocalPlaces(seedPlaces);
    } catch (e) {
      localPlaces = Array.isArray(seedPlaces) ? JSON.parse(JSON.stringify(seedPlaces)) : [];
    }

    if (!active) return;
    onPlacesChange?.(localPlaces);

    if (db) {
      const docRef = doc(db, 'notebooks', targetBookId);
      unsubscribeFirestore = onSnapshot(
        docRef,
        (snap) => {
          if (!active) return;
          if (snap.exists()) {
            const data = snap.data();
            if (Array.isArray(data?.places)) {
              saveLocalPlaces(data.places);
              onPlacesChange?.(data.places);
            }
            onSyncStatus?.({
              mode: 'firestore',
              connected: true,
              lastSyncedAt: new Date(),
              error: null,
            });
          } else if (!readOnlyMode) {
            setDoc(docRef, { updatedAt: Date.now(), places: localPlaces })
              .then(() => {
                if (!active) return;
                onSyncStatus?.({
                  mode: 'firestore',
                  connected: true,
                  lastSyncedAt: new Date(),
                  error: null,
                });
              })
              .catch((err) => {
                if (!active) return;
                onSyncStatus?.({
                  mode: 'firestore',
                  connected: false,
                  lastSyncedAt: null,
                  error: err,
                });
              });
          } else {
            onSyncStatus?.({
              mode: 'firestore',
              connected: true,
              lastSyncedAt: new Date(),
              error: null,
            });
          }
        },
        (err) => {
          if (!active) return;
          onSyncStatus?.({
            mode: 'firestore',
            connected: false,
            lastSyncedAt: null,
            error: err,
          });
        }
      );
      return;
    }

    if (cleanLegacyUrl) {
      const pullFromRtdb = async () => {
        try {
          const res = await pullPlacesFromCloud(cleanLegacyUrl);
          if (!active) return;
          if (res.status === 'data') {
            saveLocalPlaces(res.places);
            onPlacesChange?.(res.places);
          } else if (res.status === 'empty' && !readOnlyMode) {
            await pushPlacesToCloud(cleanLegacyUrl, localPlaces);
          }
          if (!active) return;
          onSyncStatus?.({
            mode: 'rtdb',
            connected: true,
            lastSyncedAt: new Date(),
            error: null,
          });
        } catch (err) {
          if (!active) return;
          onSyncStatus?.({
            mode: 'rtdb',
            connected: false,
            lastSyncedAt: null,
            error: err,
          });
        }
      };

      await pullFromRtdb();
      if (!active) return;
      pollInterval = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        pullFromRtdb();
      }, RTDB_POLL_INTERVAL_MS);
      return;
    }

    onSyncStatus?.({
      mode: 'local',
      connected: false,
      lastSyncedAt: null,
      error: null,
    });
  })();

  return () => {
    active = false;
    if (typeof unsubscribeFirestore === 'function') {
      unsubscribeFirestore();
      unsubscribeFirestore = null;
    }
    if (pollInterval !== null) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  };
}

/**
 * Save places locally and push to Firestore or legacy RTDB when writable.
 */
export async function saveAndSyncPlaces({
  places,
  bookId,
  legacyCloudUrl = '',
  readOnlyMode = false,
}) {
  saveLocalPlaces(places);

  if (readOnlyMode) {
    return { synced: false, mode: 'readonly' };
  }

  const db = isFirebaseConfigured() ? getFirestoreDb() : null;
  if (db) {
    const targetBookId = resolveBookId(bookId);
    try {
      await setDoc(doc(db, 'notebooks', targetBookId), {
        updatedAt: Date.now(),
        places,
      });
      return { synced: true, mode: 'firestore' };
    } catch (error) {
      return { synced: false, mode: 'firestore', error };
    }
  }

  const cleanLegacyUrl = normalizeCloudUrl(legacyCloudUrl);
  if (cleanLegacyUrl) {
    try {
      await pushPlacesToCloud(cleanLegacyUrl, places);
      return { synced: true, mode: 'rtdb' };
    } catch (error) {
      return { synced: false, mode: 'rtdb', error };
    }
  }

  return { synced: false, mode: 'local' };
}

/**
 * Compress an image file and upload it to Firebase Storage when available,
 * falling back cleanly to the compressed JPEG data URL.
 */
export async function uploadImageToCloud(
  file,
  { folder = 'covers', maxWidth = 800, maxHeight = 600, quality = 0.78, bookId } = {}
) {
  const dataUrl = await compressImageFile(file, maxWidth, maxHeight, quality);
  const storage = isFirebaseConfigured() ? getFirebaseStorage() : null;

  if (!storage || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return { url: dataUrl, uploadedToCloud: false };
  }

  try {
    const targetBookId = resolveBookId(bookId);
    const blob = await fetch(dataUrl).then((r) => r.blob());
    const random = Math.random().toString(36).slice(2, 8);
    const storageRef = ref(
      storage,
      `notebooks/${targetBookId}/${folder}/${Date.now()}-${random}.jpg`
    );
    await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, uploadedToCloud: true };
  } catch (e) {
    return { url: dataUrl, uploadedToCloud: false };
  }
}

/**
 * Build a shareable URL for the current Firestore notebook or legacy RTDB URL.
 */
export function buildShareUrl({ mode = 'view', bookId, legacyCloudUrl = '' } = {}) {
  const syncMode = getSyncMode(legacyCloudUrl);
  const base = getBaseShareUrl();
  const modeSuffix = mode === 'view' ? '&mode=view' : '';

  if (syncMode === 'firestore') {
    const targetBookId = resolveBookId(bookId);
    return `${base}?book=${encodeURIComponent(targetBookId)}${modeSuffix}`;
  }

  if (syncMode === 'rtdb') {
    const cleanLegacyUrl = normalizeCloudUrl(legacyCloudUrl) || legacyCloudUrl.trim();
    if (!cleanLegacyUrl) return '';
    return `${base}?cloud=${encodeURIComponent(cleanLegacyUrl)}${modeSuffix}`;
  }

  return '';
}
