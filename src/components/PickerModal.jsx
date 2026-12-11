import { useEffect, useRef, useState } from 'react';
import { Dices, MapPin, Sparkles, X } from 'lucide-react';
import { BUDGET_OPTIONS, PLACE_CATEGORIES } from '../data/constants';
import { formatDishPrice, getCoverSrc, getPriceStats, matchesBudget } from '../utils/format';

export default function PickerModal({ isOpen, places, onClose, onViewDetail }) {
  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('all');
  const [favOnly, setFavOnly] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'spinning' | 'picked' | 'nomatch'
  const [displayedPlace, setDisplayedPlace] = useState(null);
  const [winnerId, setWinnerId] = useState(null);
  const timerRef = useRef(null);

  const clearSpinTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      clearSpinTimer();
    }
    return () => clearSpinTimer();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSpin = () => {
    clearSpinTimer();

    const candidates = places.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (favOnly && !p.favorite) return false;
      if (!matchesBudget(p, budget)) return false;
      return true;
    });

    if (candidates.length === 0) {
      setStatus('nomatch');
      setDisplayedPlace(null);
      setWinnerId(null);
      return;
    }

    if (candidates.length === 1) {
      setDisplayedPlace(candidates[0]);
      setWinnerId(candidates[0].id);
      setStatus('picked');
      return;
    }

    let ticks = 0;
    const maxTicks = 12;
    setStatus('spinning');

    timerRef.current = setInterval(() => {
      const randIdx = Math.floor(Math.random() * candidates.length);
      setDisplayedPlace(candidates[randIdx]);
      ticks++;

      if (ticks >= maxTicks) {
        clearSpinTimer();
        let pool = candidates;
        if (winnerId && candidates.length > 1) {
          pool = candidates.filter((c) => c.id !== winnerId);
        }
        const winner = pool[Math.floor(Math.random() * pool.length)];
        setWinnerId(winner.id);
        setDisplayedPlace(winner);
        setStatus('picked');
      }
    }, 85);
  };

  const handleClose = () => {
    clearSpinTimer();
    onClose();
  };

  const stats = displayedPlace ? getPriceStats(displayedPlace) : null;
  const topItems = displayedPlace ? (displayedPlace.menu || []).slice(0, 3) : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Dices className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-espresso">Hôm nay đi quán nào?</h2>
              <p className="text-xs text-stone-500">Chọn tiêu chí rồi bấm quay ngẫu nhiên</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={handleClose}
            className="p-1.5 text-stone-400 hover:text-espresso rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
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
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-espresso focus:outline-none focus:border-terracotta-500"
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
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-espresso focus:outline-none focus:border-terracotta-500"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.pickerLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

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

          <div
            className={`rounded-2xl border border-stone-200 bg-stone-50 overflow-hidden min-h-[220px] flex flex-col justify-center ${
              status === 'spinning' ? 'rolling-anim' : ''
            }`}
          >
            {status === 'idle' && (
              <div className="p-6 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 text-terracotta-500 flex items-center justify-center mx-auto shadow-xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-espresso">Sẵn sàng chốt quán!</p>
                <p className="text-xs text-stone-500">
                  Bấm nút bên dưới để chọn ngẫu nhiên 1 quán từ sổ tay của bạn.
                </p>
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
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-terracotta-500 text-white text-[11px] font-semibold">
                    {displayedPlace.category}
                  </span>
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
                  Hãy thử chọn &quot;Tất cả loại hình&quot; hoặc bỏ chọn mục Yêu thích.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-4 bg-stone-50 border-t border-stone-200 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSpin}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-sm shadow-sm transition cursor-pointer"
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
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-espresso font-semibold text-sm transition cursor-pointer"
            >
              Xem menu
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
