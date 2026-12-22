/* Lucian UX/UI Prompt #092 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#092 */
import { useMemo } from 'react';
import { BUDGET_OPTIONS } from '../data/constants';
import { filterAndSortPlaces } from '../utils/filters';
import '../styles/lucian-092.css';

const POPULAR_QUERIES = ['trà sữa', 'matcha', 'bò nướng', 'cà phê'];

export default function EmptySearchState({
  places,
  search,
  category,
  favOnly,
  openNowOnly,
  budget,
  street = '',
  vibe = '',
  sort,
  readOnlyMode,
  onClearSearch,
  onResetCategory,
  onClearFavOnly,
  onClearOpenNowOnly,
  onResetBudget,
  onClearStreet,
  onClearVibe,
  onPickSuggestion,
  onResetAll,
  onOpenAdd,
}) {
  const suggestions = useMemo(() => {
    const base = { search, category, favOnly, openNowOnly, budget, street, vibe, sort };
    const candidates = [];

    if (search.trim()) {
      const count = filterAndSortPlaces(places, { ...base, search: '' }).length;
      if (count > 0) {
        candidates.push({
          key: 'search',
          label: `“${search.trim()}”`,
          count,
          action: onClearSearch,
        });
      }
    }

    if (category !== 'Tất cả') {
      const count = filterAndSortPlaces(places, { ...base, category: 'Tất cả' }).length;
      if (count > 0) {
        candidates.push({
          key: 'category',
          label: category,
          count,
          action: onResetCategory,
        });
      }
    }

    if (budget !== 'all') {
      const budgetLabel = BUDGET_OPTIONS.find((opt) => opt.value === budget)?.label || budget;
      const count = filterAndSortPlaces(places, { ...base, budget: 'all' }).length;
      if (count > 0) {
        candidates.push({
          key: 'budget',
          label: budgetLabel,
          count,
          action: onResetBudget,
        });
      }
    }

    if (openNowOnly) {
      const count = filterAndSortPlaces(places, { ...base, openNowOnly: false }).length;
      if (count > 0) {
        candidates.push({
          key: 'openNow',
          label: 'Đang mở cửa',
          count,
          action: onClearOpenNowOnly,
        });
      }
    }

    if (favOnly) {
      const count = filterAndSortPlaces(places, { ...base, favOnly: false }).length;
      if (count > 0) {
        candidates.push({
          key: 'favOnly',
          label: 'Yêu thích',
          count,
          action: onClearFavOnly,
        });
      }
    }

    if (street && onClearStreet) {
      const count = filterAndSortPlaces(places, { ...base, street: '' }).length;
      if (count > 0) {
        candidates.push({
          key: 'street',
          label: `Đường ${street}`,
          count,
          action: onClearStreet,
        });
      }
    }

    if (vibe && onClearVibe) {
      const count = filterAndSortPlaces(places, { ...base, vibe: '' }).length;
      if (count > 0) {
        candidates.push({
          key: 'vibe',
          label: 'Gu món đã chọn',
          count,
          action: onClearVibe,
        });
      }
    }

    return candidates.sort((a, b) => b.count - a.count).slice(0, 3);
  }, [
    places,
    search,
    category,
    favOnly,
    openNowOnly,
    budget,
    street,
    vibe,
    sort,
    onClearSearch,
    onResetCategory,
    onClearFavOnly,
    onClearOpenNowOnly,
    onResetBudget,
    onClearStreet,
    onClearVibe,
  ]);

  const title = search.trim()
    ? `Không có “${search.trim()}” khớp với bộ lọc hiện tại`
    : 'Không tìm thấy quán nào phù hợp';

  const subtitle = suggestions.length
    ? 'Bỏ thử một bộ lọc dưới đây để xem lại quán có sẵn:'
    : readOnlyMode
      ? 'Thử tìm theo từ khóa khác hoặc bấm một gợi ý phổ biến bên dưới nhé.'
      : 'Thử đổi từ khóa tìm kiếm, bỏ bớt bộ lọc hoặc thêm quán mới vào sổ tay.';

  return (
    <section className="ux u092-card" aria-label="Không có kết quả">
      <div className="u092-art" aria-hidden="true">
        <svg viewBox="0 0 150 92">
          <path className="u092-shelf" d="M8 30h134M8 56h134M8 82h134" />
          <g className="u092-lens">
            <circle cx="34" cy="38" r="20" />
            <path className="gl" d="M24 30a12 12 0 0 1 8-5" />
            <path d="M48 52l14 14" />
          </g>
        </svg>
      </div>

      <h3 className="u092-nt">{title}</h3>
      <p className="u092-ns">{subtitle}</p>

      {suggestions.length > 0 ? (
        <div className="u092-sgs">
          {suggestions.map((item, idx) => (
            <button
              key={item.key}
              type="button"
              className="u092-sg"
              style={{ '--i': idx }}
              onClick={item.action}
            >
              <s>{item.label}</s>
              <span>
                Xem <b>{item.count} quán</b>
              </span>
              <svg viewBox="0 0 15 15" aria-hidden="true">
                <path d="M3 7.5h9M8.5 4l3.5 3.5L8.5 11" />
              </svg>
            </button>
          ))}
        </div>
      ) : (
        <div className="u092-sgs pop">
          {POPULAR_QUERIES.map((q, idx) => (
            <button
              key={q}
              type="button"
              className="u092-sg"
              style={{ '--i': idx }}
              onClick={() => onPickSuggestion(q)}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 pt-5">
        <button
          type="button"
          onClick={onResetAll}
          className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition cursor-pointer"
        >
          Xóa bộ lọc
        </button>
        {!readOnlyMode && onOpenAdd && (
          <button
            type="button"
            onClick={onOpenAdd}
            className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm font-semibold transition cursor-pointer"
          >
            + Thêm quán mới
          </button>
        )}
      </div>
    </section>
  );
}
