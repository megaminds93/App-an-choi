/* Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Clock, Heart, MapPin, Search, Sparkles, XCircle } from 'lucide-react';
import { BUDGET_OPTIONS, CATEGORIES, SORT_OPTIONS } from '../data/constants';
import '../styles/lucian-039.css';

export default function FilterBar({
  search,
  onSearchChange,
  budget,
  onBudgetChange,
  sort,
  onSortChange,
  category,
  onCategoryChange,
  favOnly,
  onToggleFavOnly,
  favCount,
  openNowOnly = false,
  onToggleOpenNowOnly,
  openCount = 0,
  street = '',
  onStreetChange,
  streetOptions = [],
  vibe = '',
  onVibeChange,
  vibeOptions = [],
  searchInputRef,
}) {
  const tabsTrackRef = useRef(null);
  const pillRef = useRef(null);
  const tabRefs = useRef([]);
  const hasMeasuredRef = useRef(false);

  const activeIdx = favOnly ? -1 : CATEGORIES.indexOf(category);

  const movePill = useCallback(
    (animate) => {
      const pill = pillRef.current;
      if (!pill) return;
      if (activeIdx < 0) {
        pill.classList.add('is-hidden');
        return;
      }
      const btn = tabRefs.current[activeIdx];
      if (!btn) return;
      pill.classList.remove('is-hidden');
      if (!animate) pill.style.transition = 'none';
      pill.style.setProperty('--x', `${btn.offsetLeft}px`);
      pill.style.setProperty('--w', `${btn.offsetWidth}px`);
      if (!animate) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    },
    [activeIdx]
  );

  useLayoutEffect(() => {
    movePill(hasMeasuredRef.current);
    hasMeasuredRef.current = true;
  }, [movePill]);

  useEffect(() => {
    const track = tabsTrackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => movePill(false));
    ro.observe(track);
    return () => ro.disconnect();
  }, [movePill]);

  const handleTabKeyDown = (e, idx) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const nextIdx = (idx + dir + CATEGORIES.length) % CATEGORIES.length;
    onCategoryChange(CATEGORIES[nextIdx]);
    const nextBtn = tabRefs.current[nextIdx];
    if (nextBtn) {
      nextBtn.focus({ preventScroll: false });
      nextBtn.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-stone-200/80 p-3.5 sm:p-4 shadow-sm space-y-3.5 transition-colors">
      <div className="flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="placeSearchInput"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên quán, món ăn (VD: phở, trà sữa, sườn) hoặc tên đường..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-espresso placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-terracotta-500 focus:ring-2 focus:ring-terracotta-100 transition"
          />
          {search && (
            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded-md cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Lọc theo mức giá"
            value={budget}
            onChange={(e) => onBudgetChange(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-700 focus:outline-none focus:border-terracotta-500 cursor-pointer"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sắp xếp danh sách"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-700 focus:outline-none focus:border-terracotta-500 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {onToggleOpenNowOnly && (
          <button
            type="button"
            onClick={onToggleOpenNowOnly}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              openNowOnly
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Đang mở cửa ({openCount})</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleFavOnly}
          className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
            favOnly
              ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
              : 'bg-rose-50/70 text-rose-700 border-rose-200 hover:bg-rose-100'
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              favOnly ? 'fill-white text-white' : 'fill-rose-500 text-rose-500'
            }`}
          />
          <span>Yêu thích ({favCount})</span>
        </button>

        <div
          ref={tabsTrackRef}
          className="ux u039-tabs"
          role="tablist"
          aria-label="Danh mục quán"
        >
          <span
            ref={pillRef}
            className={`u039-pill${activeIdx < 0 ? ' is-hidden' : ''}`}
            aria-hidden="true"
          />
          {CATEGORIES.map((cat, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={cat}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active || (activeIdx < 0 && idx === 0) ? 0 : -1}
                onClick={() => onCategoryChange(cat)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="u039-tab"
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {(streetOptions.length > 0 || vibeOptions.length > 0) && (
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-stone-100"
          aria-label="Lọc nhanh theo tuyến đường và gu món"
        >
          {vibeOptions.map((item) => {
            const active = vibe === item.key;
            return (
              <button
                key={`vibe-${item.key}`}
                type="button"
                aria-pressed={active}
                onClick={() => onVibeChange?.(active ? '' : item.key)}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-terracotta-500 text-white border-transparent shadow-xs'
                    : 'bg-amber-50/70 text-amber-800 border-amber-200/80 hover:bg-amber-100'
                }`}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{item.label}</span>
                <span className={active ? 'opacity-85' : 'opacity-65'}>({item.count})</span>
              </button>
            );
          })}

          {vibeOptions.length > 0 && streetOptions.length > 0 && (
            <span className="h-4 w-px bg-stone-200 shrink-0 mx-0.5" aria-hidden="true" />
          )}

          {streetOptions.map((item) => {
            const active = street === item.label;
            return (
              <button
                key={`street-${item.label}`}
                type="button"
                aria-pressed={active}
                onClick={() => onStreetChange?.(active ? '' : item.label)}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-espresso text-white border-transparent shadow-xs'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{item.label}</span>
                <span className={active ? 'opacity-80' : 'opacity-60'}>({item.count})</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
