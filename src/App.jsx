import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Download,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Upload,
  X,
} from 'lucide-react';
import seedPlaces from './data/places.json';
import { BANNER_KEY, CLOUD_URL_KEY } from './data/constants';
import { normalizeCloudUrl } from './utils/format';
import {
  extractStreetOptions,
  extractVibeOptions,
  filterAndSortPlaces,
  isPlaceOpenNow,
} from './utils/filters';
import {
  exportPlacesJson,
  parseImportedPlacesJson,
  pullPlacesFromCloud,
} from './utils/storage';
import { copyTextToClipboard } from './utils/clipboard';
import {
  buildShareUrl,
  getShareContext,
  getSyncMode,
  isLocalAdminHost,
  saveAndSyncPlaces,
  subscribePlaces,
} from './services/syncService';
import Layout, { usePwaInstall } from './components/Layout';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import PlaceCard from './components/PlaceCard';
import DetailModal from './components/DetailModal';
import DishLightboxModal from './components/DishLightboxModal';
import RandomPicker from './components/RandomPicker';
import PlaceFormModal from './components/PlaceFormModal';
import SyncModal from './components/SyncModal';
import ConfirmModal from './components/ConfirmModal';
import ToastContainer from './components/ToastContainer';
import EmptySearchState from './components/EmptySearchState';
import { ChristmasSnowfall, useChristmasSeason } from './components/ChristmasDecor';

const VIEW_MODE_KEY = 'hom-nay-an-gi-view-mode';
const VIEW_MODES = [
  { key: 'cards', label: 'Thẻ lớn', icon: Square },
  { key: 'grid', label: 'Lưới', icon: LayoutGrid },
  { key: 'compact', label: 'Gọn', icon: List },
];

function getInitialViewMode() {
  try {
    const saved = localStorage.getItem(VIEW_MODE_KEY);
    if (saved === 'cards' || saved === 'grid' || saved === 'compact') return saved;
  } catch (e) {}
  return 'cards';
}

export default function App() {
  const initialCtx = useMemo(() => getShareContext(), []);

  const [places, setPlaces] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const [favOnly, setFavOnly] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [budget, setBudget] = useState('all');
  const [street, setStreet] = useState('');
  const [vibe, setVibe] = useState('');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState(getInitialViewMode);
  const [showScrollTools, setShowScrollTools] = useState(false);
  const searchInputRef = useRef(null);

  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem(BANNER_KEY) === '1';
    } catch (e) {
      return false;
    }
  });

  const [activeDetailId, setActiveDetailId] = useState(null);
  const [detailMenuFilter, setDetailMenuFilter] = useState('all');
  const [billQty, setBillQty] = useState({});
  const [activeDish, setActiveDish] = useState(null);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlaceId, setEditingPlaceId] = useState(null);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [toasts, setToasts] = useState([]);

  const [bookId] = useState(initialCtx.bookId);
  const [cloudUrl, setCloudUrl] = useState(initialCtx.legacyCloudUrl);
  const [readOnlyMode, setReadOnlyMode] = useState(initialCtx.readOnlyMode);
  const [syncMode, setSyncMode] = useState(() => getSyncMode(initialCtx.legacyCloudUrl));
  const [isCloudConnected, setIsCloudConnected] = useState(
    () => getSyncMode(initialCtx.legacyCloudUrl) !== 'local'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const { canInstall: canInstallPwa, promptInstall } = usePwaInstall();
  const { isChristmas, toggleChristmas } = useChristmasSeason();

  const isFormOpenRef = useRef(isFormOpen);
  isFormOpenRef.current = isFormOpen;

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, fading: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 240);
  }, []);

  const showToast = useCallback(
    (message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, fading: false }]);
      setTimeout(() => {
        dismissToast(id);
      }, 2400);
    },
    [dismissToast]
  );

  const commitPlaces = useCallback(
    (nextPlaces) => {
      setPlaces(nextPlaces);
      saveAndSyncPlaces({
        places: nextPlaces,
        bookId,
        legacyCloudUrl: cloudUrl,
        readOnlyMode,
      })
        .then((res) => {
          if (res?.synced) {
            setLastSyncedAt(new Date());
            setIsCloudConnected(true);
          }
        })
        .catch(() => {
          // Local IndexedDB save already succeeded
        });
    },
    [bookId, cloudUrl, readOnlyMode]
  );

  // Subscribe to IndexedDB + Firestore realtime (or legacy RTDB polling)
  useEffect(() => {
    const unsubscribe = subscribePlaces({
      bookId,
      legacyCloudUrl: cloudUrl,
      seedPlaces,
      readOnlyMode,
      onPlacesChange: (nextPlaces) => {
        if (!isFormOpenRef.current) {
          setPlaces(nextPlaces);
        }
      },
      onSyncStatus: (status) => {
        setSyncMode(status.mode);
        setIsCloudConnected(Boolean(status.connected));
        if (status.lastSyncedAt) {
          setLastSyncedAt(status.lastSyncedAt);
        }
      },
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [bookId, cloudUrl, readOnlyMode]);

  const modalLayerCount =
    (activeDetailId ? 1 : 0) +
    (activeDish ? 1 : 0) +
    (isPickerOpen ? 1 : 0) +
    (isFormOpen ? 1 : 0) +
    (isSyncOpen ? 1 : 0) +
    (confirmState ? 1 : 0);
  const isAnyModalOpen = modalLayerCount > 0;

  const modalStateRef = useRef({});
  modalStateRef.current = {
    activeDish,
    confirmState,
    isSyncOpen,
    isFormOpen,
    isPickerOpen,
    activeDetailId,
  };
  const prevModalCountRef = useRef(0);
  const allowExitRef = useRef(false);

  // Lock background page scroll while any modal or bottom sheet is open
  useEffect(() => {
    document.documentElement.classList.toggle('modal-open', isAnyModalOpen);
    document.body.classList.toggle('modal-open', isAnyModalOpen);
    return () => {
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    };
  }, [isAnyModalOpen]);

  // Seed history guard on mount & handle Android/mobile Back button cleanly
  useEffect(() => {
    try {
      if (window.history.state?.appGuard !== 'home') {
        window.history.pushState({ appGuard: 'home' }, '', window.location.href);
      }
    } catch (e) {}

    const onPopState = () => {
      if (allowExitRef.current) return;
      const cur = modalStateRef.current;
      if (cur.activeDish) {
        setActiveDish(null);
        return;
      }
      if (cur.confirmState) {
        setConfirmState(null);
        return;
      }
      if (cur.isSyncOpen) {
        setIsSyncOpen(false);
        return;
      }
      if (cur.isFormOpen) {
        setIsFormOpen(false);
        return;
      }
      if (cur.isPickerOpen) {
        setIsPickerOpen(false);
        return;
      }
      if (cur.activeDetailId) {
        setActiveDetailId(null);
        return;
      }

      try {
        window.history.pushState({ appGuard: 'home' }, '', window.location.href);
      } catch (e) {}

      setConfirmState({
        title: 'Thoát ứng dụng?',
        message: 'Bạn có chắc muốn thoát khỏi Hôm nay ăn gìiiiiii không?',
        cancelLabel: 'Ở lại',
        confirmLabel: 'Thoát',
        onConfirm: () => {
          allowExitRef.current = true;
          setConfirmState(null);
          try {
            window.close();
          } catch (e) {}
          try {
            if (window.history.length > 2) {
              window.history.go(-2);
            } else if (window.history.length > 1) {
              window.history.go(-1);
            }
          } catch (e) {}
          setTimeout(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
              allowExitRef.current = false;
              showToast('Vuốt về màn hình chính để đóng hẳn ứng dụng.');
            }
          }, 300);
        },
      });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Push a history entry whenever a new modal layer opens so Back closes it instead of leaving the app
  useEffect(() => {
    if (modalLayerCount > prevModalCountRef.current) {
      try {
        window.history.pushState({ appGuard: 'modal' }, '', window.location.href);
      } catch (e) {}
    }
    prevModalCountRef.current = modalLayerCount;
  }, [modalLayerCount]);

  // Layered Escape key closes top-most modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (activeDish) {
        setActiveDish(null);
      } else if (confirmState) {
        setConfirmState(null);
      } else if (isSyncOpen) {
        setIsSyncOpen(false);
      } else if (isFormOpen) {
        setIsFormOpen(false);
      } else if (isPickerOpen) {
        setIsPickerOpen(false);
      } else if (activeDetailId) {
        setActiveDetailId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeDish, confirmState, isSyncOpen, isFormOpen, isPickerOpen, activeDetailId]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_KEY, viewMode);
    } catch (e) {}
  }, [viewMode]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTools(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickSearch = useCallback(() => {
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    }, 180);
  }, []);

  const streetOptions = useMemo(() => extractStreetOptions(places), [places]);
  const vibeOptions = useMemo(() => extractVibeOptions(places), [places]);

  const filteredPlaces = useMemo(
    () =>
      filterAndSortPlaces(places, {
        search,
        category,
        favOnly,
        openNowOnly,
        budget,
        street,
        vibe,
        sort,
      }),
    [places, search, category, favOnly, openNowOnly, budget, street, vibe, sort]
  );

  const favCount = useMemo(() => places.filter((p) => p.favorite).length, [places]);
  const openCount = useMemo(() => places.filter((p) => isPlaceOpenNow(p)).length, [places]);
  const totalDishesCount = useMemo(
    () => filteredPlaces.reduce((sum, p) => sum + (p.menu ? p.menu.length : 0), 0),
    [filteredPlaces]
  );

  const activeDetailPlace = useMemo(
    () => places.find((p) => p.id === activeDetailId) || null,
    [places, activeDetailId]
  );

  const editingPlace = useMemo(
    () => (editingPlaceId ? places.find((p) => p.id === editingPlaceId) || null : null),
    [places, editingPlaceId]
  );

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(BANNER_KEY, '1');
    } catch (e) {}
  };

  const handleToggleFavorite = (id) => {
    const target = places.find((p) => p.id === id);
    if (!target) return;
    const nextFav = !target.favorite;
    const nextPlaces = places.map((p) => (p.id === id ? { ...p, favorite: nextFav } : p));
    commitPlaces(nextPlaces);
    showToast(
      nextFav ? `Đã thêm "${target.name}" vào Yêu thích` : `Đã bỏ yêu thích "${target.name}"`
    );
  };

  const handleOpenDetail = (id) => {
    setActiveDetailId(id);
    setDetailMenuFilter('all');
    setBillQty({});
  };

  const handleCopyAddress = async (place) => {
    const ok = await copyTextToClipboard(`${place.name} - ${place.address}`);
    showToast(ok ? 'Đã sao chép địa chỉ vào bộ nhớ tạm!' : 'Không thể sao chép tự động.');
  };

  const handleSaveForm = ({ editId, payload }) => {
    if (readOnlyMode) return;
    if (editId) {
      const nextPlaces = places.map((p) => (p.id === editId ? { ...p, ...payload } : p));
      commitPlaces(nextPlaces);
      showToast(`Đã cập nhật "${payload.name}"`);
    } else {
      const newPlace = {
        id: `place-${Date.now()}`,
        favorite: false,
        createdAt: Date.now(),
        ...payload,
      };
      commitPlaces([newPlace, ...places]);
      showToast(`Đã lưu quán "${payload.name}" vào sổ tay!`);
    }
    setIsFormOpen(false);
    setEditingPlaceId(null);
  };

  const handleDeletePlace = (place) => {
    if (readOnlyMode) return;
    setConfirmState({
      title: `Xóa quán "${place.name}"?`,
      message: 'Toàn bộ menu và địa chỉ của quán này sẽ bị xóa khỏi sổ tay.',
      onConfirm: () => {
        const nextPlaces = places.filter((p) => p.id !== place.id);
        commitPlaces(nextPlaces);
        setActiveDetailId(null);
        setConfirmState(null);
        showToast(`Đã xóa "${place.name}"`);
      },
    });
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('Tất cả');
    setFavOnly(false);
    setOpenNowOnly(false);
    setBudget('all');
    setStreet('');
    setVibe('');
  };

  const handleExportJson = () => {
    exportPlacesJson(places);
    showToast('Đã tải xuống file sao lưu JSON!');
  };

  const handleImportJson = (e) => {
    if (readOnlyMode) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedPlacesJson(reader.result);
        commitPlaces(imported);
        showToast(`Đã nhập thành công ${imported.length} quán!`);
      } catch (err) {
        showToast('File JSON không hợp lệ. Vui lòng kiểm tra lại.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetSample = () => {
    if (readOnlyMode) return;
    setConfirmState({
      title: 'Khôi phục dữ liệu mẫu?',
      message: 'Danh sách hiện tại sẽ được thay bằng dữ liệu mẫu ban đầu. Bạn có muốn tiếp tục?',
      onConfirm: () => {
        const fresh = JSON.parse(JSON.stringify(seedPlaces));
        commitPlaces(fresh);
        setConfirmState(null);
        showToast('Đã khôi phục danh sách mẫu!');
      },
    });
  };

  const handleConnectCloud = async (rawUrl) => {
    if (readOnlyMode) return;
    const normalized = normalizeCloudUrl(rawUrl);
    if (!normalized) {
      showToast('Vui lòng nhập link Firebase bắt đầu bằng https://');
      return;
    }
    setCloudUrl(normalized);
    setSyncMode(getSyncMode(normalized));
    try {
      localStorage.setItem(CLOUD_URL_KEY, normalized);
    } catch (e) {}

    try {
      const res = await pullPlacesFromCloud(normalized);
      if (res.status === 'data') {
        setPlaces(res.places);
        setLastSyncedAt(new Date());
        setIsCloudConnected(true);
        showToast(`Đã cập nhật ${res.places.length} quán mới nhất từ Cloud!`);
      } else if (res.status === 'empty' && !readOnlyMode) {
        await saveAndSyncPlaces({
          places,
          bookId,
          legacyCloudUrl: normalized,
          readOnlyMode,
        });
        setLastSyncedAt(new Date());
        setIsCloudConnected(true);
        showToast('Đã đồng bộ toàn bộ quán & ảnh lên Cloud!');
      }
    } catch (e) {
      showToast('Không tải được dữ liệu từ Cloud. Kiểm tra kết nối mạng hoặc link Firebase.');
    }
  };

  const handleDisconnectCloud = () => {
    if (readOnlyMode) return;
    setCloudUrl('');
    setReadOnlyMode(!isLocalAdminHost());
    setSyncMode(getSyncMode(''));
    setIsCloudConnected(getSyncMode('') !== 'local');
    try {
      localStorage.removeItem(CLOUD_URL_KEY);
    } catch (e) {}
    showToast('Đã ngắt đồng bộ Cloud, quay về lưu trên máy.');
  };

  const handlePullRtdb = async () => {
    if (readOnlyMode || !cloudUrl) return;
    try {
      const res = await pullPlacesFromCloud(cloudUrl);
      if (res.status === 'data') {
        setPlaces(res.places);
        setLastSyncedAt(new Date());
        setIsCloudConnected(true);
        showToast(`Đã cập nhật ${res.places.length} quán mới nhất từ Cloud!`);
      }
    } catch (e) {
      showToast('Không tải được dữ liệu từ Cloud. Kiểm tra kết nối mạng hoặc link Firebase.');
    }
  };

  const handleCopyShareLink = async (mode) => {
    const shareUrl = buildShareUrl({ mode, bookId, legacyCloudUrl: cloudUrl });
    if (!shareUrl) return;
    const ok = await copyTextToClipboard(shareUrl);
    showToast(ok ? 'Đã sao chép link chia sẻ vào bộ nhớ tạm!' : 'Không thể sao chép tự động.');
  };

  const handleSelectMobileTab = (tab) => {
    if (tab === 'favorites') {
      setFavOnly(true);
    } else {
      setFavOnly(false);
    }
  };

  const handleInstallPwa = async () => {
    const accepted = await promptInstall();
    if (accepted) {
      showToast('Đã cài Hôm nay ăn gìiiiiii ra màn hình chính!');
    }
  };

  return (
    <Layout
      header={
        <Header
          isCloudConnected={isCloudConnected}
          readOnlyMode={readOnlyMode}
          onOpenSync={() => setIsSyncOpen(true)}
          onOpenPicker={() => setIsPickerOpen(true)}
          onOpenAdd={() => {
            setEditingPlaceId(null);
            setIsFormOpen(true);
          }}
          isChristmas={isChristmas}
          onToggleChristmas={toggleChristmas}
        />
      }
      activeTab={favOnly ? 'favorites' : 'explore'}
      onSelectTab={handleSelectMobileTab}
      onOpenPicker={() => setIsPickerOpen(true)}
      onOpenAdd={() => {
        setEditingPlaceId(null);
        setIsFormOpen(true);
      }}
      readOnlyMode={readOnlyMode}
      favCount={favCount}
      canInstallPwa={canInstallPwa}
      onInstallPwa={handleInstallPwa}
    >
      {isChristmas && <ChristmasSnowfall />}
      {!bannerDismissed && (
        <div className="bg-terracotta-50 border border-terracotta-200/80 rounded-2xl px-4 py-3 flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-stone-700">
            <Sparkles className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5 sm:mt-0" />
            {readOnlyMode ? (
              <span>
                Đang có sẵn <strong>{places.length} quán</strong> ngon đã được tuyển chọn. Bấm vào
                từng quán để xem menu, ảnh món, chỉ đường Google Maps và nhẩm tính hóa đơn!
              </span>
            ) : (
              <span>
                Đang có sẵn <strong>{places.length} quán</strong> trong sổ tay của bạn. Bạn có thể
                tải ảnh quán &amp; ảnh từng món từ máy (lưu bằng IndexedDB) và bấm{' '}
                <strong>Đồng bộ</strong> để chia sẻ cập nhật tự động cho bạn bè.
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={handleDismissBanner}
            className="p-1 text-stone-400 hover:text-stone-700 rounded-lg transition shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        budget={budget}
        onBudgetChange={setBudget}
        sort={sort}
        onSortChange={setSort}
        category={category}
        onCategoryChange={(cat) => {
          setCategory(cat);
          setFavOnly(false);
        }}
        favOnly={favOnly}
        onToggleFavOnly={() => setFavOnly((prev) => !prev)}
        favCount={favCount}
        openNowOnly={openNowOnly}
        onToggleOpenNowOnly={() => setOpenNowOnly((prev) => !prev)}
        openCount={openCount}
        street={street}
        onStreetChange={setStreet}
        streetOptions={streetOptions}
        vibe={vibe}
        onVibeChange={setVibe}
        vibeOptions={vibeOptions}
        searchInputRef={searchInputRef}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-600 px-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-espresso">Hiển thị {filteredPlaces.length} quán</span>
          <span className="text-stone-300">•</span>
          <span>{totalDishesCount} món trong thực đơn</span>
          {(street || vibe) && (
            <button
              type="button"
              onClick={() => {
                setStreet('');
                setVibe('');
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-terracotta-50 text-terracotta-600 text-[11px] font-semibold hover:opacity-85 transition cursor-pointer"
            >
              <span>
                {[street && `Đường ${street}`, vibe && vibeOptions.find((v) => v.key === vibe)?.label]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="group"
            aria-label="Chế độ hiển thị danh sách"
            className="inline-flex items-center p-0.5 rounded-xl bg-stone-100 border border-stone-200/80"
          >
            {VIEW_MODES.map(({ key, label, icon: Icon }) => {
              const active = viewMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`Xem kiểu ${label}`}
                  aria-pressed={active}
                  title={`Xem kiểu ${label}`}
                  onClick={() => setViewMode(key)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white text-espresso shadow-xs'
                      : 'text-stone-500 hover:text-espresso'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {!readOnlyMode && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-600 hover:text-espresso hover:bg-stone-200/60 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sao lưu JSON</span>
              </button>

              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-600 hover:text-espresso hover:bg-stone-200/60 transition cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Nhập JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleResetSample}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-stone-500 hover:text-terracotta-600 hover:bg-terracotta-50 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mẫu</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {filteredPlaces.length > 0 ? (
        <section
          className={
            viewMode === 'compact'
              ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5'
              : viewMode === 'grid'
                ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4'
                : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
          }
        >
          {filteredPlaces.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              viewMode={viewMode}
              onSelect={handleOpenDetail}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </section>
      ) : (
        <EmptySearchState
          places={places}
          search={search}
          category={category}
          favOnly={favOnly}
          openNowOnly={openNowOnly}
          budget={budget}
          street={street}
          vibe={vibe}
          sort={sort}
          readOnlyMode={readOnlyMode}
          onClearSearch={() => setSearch('')}
          onResetCategory={() => setCategory('Tất cả')}
          onClearFavOnly={() => setFavOnly(false)}
          onClearOpenNowOnly={() => setOpenNowOnly(false)}
          onResetBudget={() => setBudget('all')}
          onClearStreet={() => setStreet('')}
          onClearVibe={() => setVibe('')}
          onPickSuggestion={(q) => setSearch(q)}
          onResetAll={handleResetFilters}
          onOpenAdd={() => {
            setEditingPlaceId(null);
            setIsFormOpen(true);
          }}
        />
      )}

      {showScrollTools && !isAnyModalOpen && (
        <div className="fixed right-4 bottom-20 sm:bottom-6 z-30 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleQuickSearch}
            aria-label="Tìm nhanh"
            title="Tìm nhanh"
            className="w-10 h-10 rounded-full bg-white text-espresso border border-stone-200/90 shadow-lg hover:scale-105 active:scale-95 flex items-center justify-center transition cursor-pointer"
          >
            <Search className="w-4 h-4 text-terracotta-500" />
          </button>
          <button
            type="button"
            onClick={handleScrollToTop}
            aria-label="Lên đầu trang"
            title="Lên đầu trang"
            className="w-10 h-10 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white shadow-lg hover:scale-105 active:scale-95 flex items-center justify-center transition cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      )}

      <DetailModal
        place={activeDetailPlace}
        menuFilter={detailMenuFilter}
        onMenuFilterChange={setDetailMenuFilter}
        billQty={billQty}
        onIncrementBill={(mid) =>
          setBillQty((prev) => ({ ...prev, [mid]: (prev[mid] || 0) + 1 }))
        }
        onDecrementBill={(mid) =>
          setBillQty((prev) => {
            const next = { ...prev };
            if ((next[mid] || 0) > 1) {
              next[mid] -= 1;
            } else {
              delete next[mid];
            }
            return next;
          })
        }
        onClearBill={() => setBillQty({})}
        onClose={() => setActiveDetailId(null)}
        onToggleFavorite={handleToggleFavorite}
        onCopyAddress={handleCopyAddress}
        onOpenDish={(dish) => setActiveDish(dish)}
        onEdit={(id) => {
          setActiveDetailId(null);
          setEditingPlaceId(id);
          setIsFormOpen(true);
        }}
        onDelete={handleDeletePlace}
        readOnlyMode={readOnlyMode}
      />

      <DishLightboxModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onQuickAdd={(dishId) => {
          setBillQty((prev) => ({ ...prev, [dishId]: (prev[dishId] || 0) + 1 }));
          setActiveDish(null);
          showToast('Đã thêm món vào mục nhẩm tính hóa đơn!');
        }}
      />

      <RandomPicker
        isOpen={isPickerOpen}
        places={places}
        onClose={() => setIsPickerOpen(false)}
        onViewDetail={(id) => handleOpenDetail(id)}
      />

      {!readOnlyMode && (
        <>
          <PlaceFormModal
            isOpen={isFormOpen}
            editingPlace={editingPlace}
            onClose={() => {
              setIsFormOpen(false);
              setEditingPlaceId(null);
            }}
            onSave={handleSaveForm}
            onToast={showToast}
          />

          <SyncModal
            isOpen={isSyncOpen}
            syncMode={syncMode}
            cloudUrl={cloudUrl}
            bookId={bookId}
            readOnlyMode={readOnlyMode}
            lastSyncedAt={lastSyncedAt}
            onClose={() => setIsSyncOpen(false)}
            onConnect={handleConnectCloud}
            onDisconnect={handleDisconnectCloud}
            onPull={handlePullRtdb}
            onCopyLink={handleCopyShareLink}
          />
        </>
      )}

      <ConfirmModal
        confirmState={confirmState}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm?.()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </Layout>
  );
}
