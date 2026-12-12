import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Dices, MapPin, Sparkles, X } from 'lucide-react';
import { BUDGET_OPTIONS, PLACE_CATEGORIES } from '../data/constants';
import { filterAndSortPlaces, getOpenStatus } from '../utils/filters';
import { formatDishPrice, getCoverSrc, getPriceStats } from '../utils/format';
import SheetHandle, { useSheetDismiss } from './SheetHandle';

const SPIN_DELAYS = [65, 75, 90, 105, 125, 145, 170, 200, 230, 260];

const WHEEL_COLORS = [
  '#E85D2A', // terracotta-500
  '#F59E0B', // amber-500
  '#10B981', // emerald-500
  '#E7E5E4', // stone-200
  '#D14B1C', // terracotta-600
  '#FBBF24', // amber-400
  '#34D399', // emerald-400
  '#D6D3D1', // stone-300
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildWheelSlicePath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

function RouletteWheel({ rotation, isSpinning, compact = false }) {
  const segmentAngle = 360 / WHEEL_COLORS.length;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-all duration-300 ${
        compact ? 'w-14 h-14' : 'w-24 h-24'
      }`}
    >
      {/* Top pointer */}
      <div
        aria-hidden="true"
        className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[11px] border-l-transparent border-r-transparent border-t-espresso drop-shadow-xs"
      />

      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="w-full h-full drop-shadow-sm"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning
            ? 'transform 1.5s cubic-bezier(0.17, 0.67, 0.14, 0.99)'
            : 'transform 0.5s ease-out',
        }}
      >
        <circle cx="60" cy="60" r="56" fill="#FAF8F5" stroke="#1F1916" strokeWidth="3" />
        {WHEEL_COLORS.map((color, idx) => (
          <path
            key={idx}
            d={buildWheelSlicePath(60, 60, 53, idx * segmentAngle, (idx + 1) * segmentAngle)}
            fill={color}
            stroke="#FAF8F5"
            strokeWidth="1.5"
          />
        ))}
        <circle cx="60" cy="60" r="12" fill="#FAF8F5" stroke="#1F1916" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="4.5" fill="#E85D2A" />
      </svg>
    </div>
  );
}

export default function RandomPicker({ isOpen, places, onClose, onViewDetail }) {
  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('all');
  const [favOnly, setFavOnly] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'spinning' | 'picked' | 'nomatch'
  const [displayedPlace, setDisplayedPlace] = useState(null);
  const [winnerId, setWinnerId] = useState(null);
  const [wheelRotation, setWheelRotation] = useState(0);
  const timerRef = useRef(null);

  const clearSpinTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    clearSpinTimer();
    setStatus((prev) => (prev === 'spinning' ? 'idle' : prev));
    onClose();
  }, [clearSpinTimer, onClose]);

  const { panelStyle, handleDragHandlers, movedRef } = useSheetDismiss(handleClose);

  useEffect(() => {
    if (!isOpen) {
      clearSpinTimer();
      setStatus((prev) => (prev === 'spinning' ? 'idle' : prev));
    }
    return () => clearSpinTimer();
  }, [isOpen, clearSpinTimer]);

  const candidates = useMemo(
    () =>
      filterAndSortPlaces(places || [], {
        category: category === 'all' ? 'Tất cả' : category,
        budget,
        favOnly,
        openNowOnly,
      }),
    [places, category, budget, favOnly, openNowOnly]
  );

  if (!isOpen) return null;

  const handleSpin = () => {
    clearSpinTimer();

    if (candidates.length === 0) {
      setStatus('nomatch');
      setDisplayedPlace(null);
      setWinnerId(null);
      return;
    }

    if (candidates.length === 1) {
      setWheelRotation((prev) => prev + 720);
      setDisplayedPlace(candidates[0]);
      setWinnerId(candidates[0].id);
      setStatus('picked');
      return;
    }

    const prevWinnerId = winnerId;
    setStatus('spinning');
    setWheelRotation((prev) => prev + 1080 + Math.floor(Math.random() * 360));

    let step = 0;
    let lastShownId = displayedPlace?.id || null;

    const runStep = () => {
      if (step < SPIN_DELAYS.length) {
        let pool = candidates;
        if (lastShownId && candidates.length > 1) {
          pool = candidates.filter((c) => c.id !== lastShownId);
        }
        const nextCandidate = pool[Math.floor(Math.random() * pool.length)];
        lastShownId = nextCandidate.id;
        setDisplayedPlace(nextCandidate);

        const delay = SPIN_DELAYS[step];
        step += 1;
        timerRef.current = setTimeout(runStep, delay);
        return;
      }

      let winnerPool = candidates;
      if (prevWinnerId && candidates.length > 1) {
        winnerPool = candidates.filter((c) => c.id !== prevWinnerId);
      }
      const winner = winnerPool[Math.floor(Math.random() * winnerPool.length)];
      setWinnerId(winner.id);
      setDisplayedPlace(winner);
      setStatus('picked');
      timerRef.current = null;
    };

    timerRef.current = setTimeout(runStep, SPIN_DELAYS[0]);
  };

  const stats = displayedPlace ? getPriceStats(displayedPlace) : null;
  const openStatus = displayedPlace ? getOpenStatus(displayedPlace.hours) : null;
  const topItems = displayedPlace
    ? (displayedPlace.menu || [])
        .slice()
        .sort((a, b) => Number(Boolean(b.signature)) - Number(Boolean(a.signature)))
        .slice(0, 3)
    : [];

  return (
    <div
      className="mobile-sheet-backdrop fixed inset-0 z-50 bg-espresso/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        style={panelStyle}
        className="mobile-sheet-panel bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200"
      >
        <SheetHandle onClose={handleClose} dragHandlers={handleDragHandlers} movedRef={movedRef} />

        <div className="px-5 py-3.5 sm:py-4 border-b border-stone-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Dices className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-espresso truncate">
                Hôm nay đi quán nào?
              </h2>
              <p className="text-xs text-stone-500 truncate">
                Chọn tiêu chí rồi bấm quay vòng ngẫu nhiên
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={handleClose}
            className="touch-target p-2 text-stone-400 hover:text-espresso rounded-xl transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto overscroll-contain space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="pickerCategory"
                className="block text-xs font-semibold text-stone-600 mb-1"
              >
                Loại hình
              </label>
              <select
                id="pickerCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-espresso focus:outline-none focus:border-terracotta-500"
              >
                <option value="all">Tất cả loại hình</option>
                {PLACE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pickerBudget"
                className="block text-xs font-semibold text-stone-600 mb-1"
              >
                Mức giá
              </label>
              <select
                id="pickerBudget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-espresso focus:outline-none focus:border-terracotta-500"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.pickerLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={favOnly}
                onChange={(e) => setFavOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-terracotta-500"
              />
              <span>
                Chỉ chọn trong danh sách <strong>Quán yêu thích ❤️</strong>
              </span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={openNowOnly}
                onChange={(e) => setOpenNowOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-600"
              />
              <span>Chỉ chọn quán Đang mở cửa 🟢</span>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                candidates.length > 0
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-stone-100 text-stone-600 border-stone-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tìm thấy {candidates.length} quán phù hợp</span>
            </span>
          </div>

          <div
            className={`rounded-2xl border border-stone-200 bg-stone-50 overflow-hidden min-h-[220px] flex flex-col justify-center ${
              status === 'spinning' ? 'ring-2 ring-terracotta-200' : ''
            }`}
          >
            {status !== 'nomatch' && (
              <div
                className={`flex items-center gap-3 px-4 ${
                  status === 'idle'
                    ? 'flex-col justify-center text-center py-6'
                    : 'py-2.5 bg-cream border-b border-stone-200/80'
                }`}
              >
                <RouletteWheel
                  rotation={wheelRotation}
                  isSpinning={status === 'spinning'}
                  compact={status !== 'idle'}
                />

                {status === 'idle' ? (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-espresso">Sẵn sàng chốt quán!</p>
                    <p className="text-xs text-stone-500">
                      Bấm nút bên dưới để quay ngẫu nhiên 1 quán từ sổ tay của bạn.
                    </p>
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-terracotta-600 uppercase tracking-wider">
                      {status === 'spinning' ? 'Đang quay chọn quán...' : 'Chốt đơn quán này!'}
                    </p>
                    <p className="text-xs text-stone-500 truncate">
                      {status === 'spinning'
                        ? 'Vòng quay đang chạy qua các gợi ý phù hợp...'
                        : 'Quán đã được chọn ngẫu nhiên theo tiêu chí của bạn'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {(status === 'spinning' || status === 'picked') && displayedPlace && (
              <div>
                <div className="relative h-36 bg-stone-200">
                  <img
                    src={getCoverSrc(displayedPlace.coverId, displayedPlace.customCover)}
                    alt={displayedPlace.name}
                    onError={(e) => {
                      const fb = getCoverSrc(displayedPlace.coverId || 'cafe', '');
                      if (e.currentTarget.src !== fb && !e.currentTarget.dataset.fallbackApplied) {
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src = fb;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-terracotta-500 text-white text-[11px] font-semibold">
                      {displayedPlace.category}
                    </span>
                    {openStatus && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
                          openStatus.isOpen === true
                            ? 'bg-emerald-500 text-white'
                            : openStatus.isOpen === false
                            ? 'bg-stone-800/85 text-stone-200'
                            : 'bg-white/90 text-stone-700'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{openStatus.label}</span>
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
                    <h3 className="text-lg font-extrabold leading-tight">{displayedPlace.name}</h3>
                    <p className="text-xs text-amber-200 font-semibold mt-0.5">
                      {stats.label} • ★ {Number(displayedPlace.rating).toFixed(1)}
                    </p>
                  </div>
                </div>
                <div className="p-4 space-y-2.5 bg-white">
                  <div className="flex items-start gap-2 text-xs text-stone-700">
                    <MapPin className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
                    <span className="font-medium leading-snug">{displayedPlace.address}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {topItems.map((m) => (
                      <span
                        key={m.id}
                        className="px-2 py-1 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-medium"
                      >
                        {m.name}{' '}
                        <strong className="text-terracotta-600">{formatDishPrice(m.price)}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {status === 'nomatch' && (
              <div className="p-6 text-center space-y-1.5">
                <p className="text-sm font-bold text-stone-700">
                  Không có quán nào khớp tiêu chí này
                </p>
                <p className="text-xs text-stone-500">
                  Hãy thử chọn &quot;Tất cả loại hình&quot; hoặc bỏ bớt bộ lọc đang bật.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-4 bg-stone-50 border-t border-stone-200 flex items-center gap-2.5 safe-bottom">
          <button
            type="button"
            onClick={handleSpin}
            className="touch-target flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-sm shadow-sm transition cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>
              {status === 'spinning'
                ? 'Đang chọn quán...'
                : status === 'picked'
                ? 'Quay lại quán khác'
                : 'Quay chọn quán!'}
            </span>
          </button>

          {status === 'picked' && winnerId && (
            <button
              type="button"
              onClick={() => {
                const id = winnerId;
                handleClose();
                onViewDetail(id);
              }}
              className="touch-target px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-espresso font-semibold text-sm transition cursor-pointer"
            >
              Xem menu
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
