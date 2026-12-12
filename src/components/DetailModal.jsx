import {
  BookOpen,
  Clock,
  Copy,
  CupSoda,
  Heart,
  MapPin,
  Navigation,
  Pencil,
  Star,
  StickyNote,
  Trash2,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { formatDishPrice, formatVND, getCoverSrc, getPriceStats } from '../utils/format';
import SheetHandle, { useSheetDismiss } from './SheetHandle';

export default function DetailModal({
  place,
  menuFilter,
  onMenuFilterChange,
  billQty,
  onIncrementBill,
  onDecrementBill,
  onClearBill,
  onClose,
  onToggleFavorite,
  onCopyAddress,
  onOpenDish,
  onEdit,
  onDelete,
  readOnlyMode,
}) {
  const { panelStyle, handleDragHandlers, surfaceDragHandlers, movedRef } =
    useSheetDismiss(onClose);

  if (!place) return null;

  const stats = getPriceStats(place);
  const coverSrc = getCoverSrc(place.coverId, place.customCover);
  const fallbackSrc = getCoverSrc(place.coverId || 'cafe', '');
  const mapsUrl =
    place.mapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(`${place.name} ${place.address}`);

  const filteredMenu = (place.menu || []).filter((m) => {
    if (menuFilter === 'all') return true;
    return m.type === menuFilter;
  });

  let totalCount = 0;
  let totalPrice = 0;
  (place.menu || []).forEach((item) => {
    const q = billQty[item.id] || 0;
    if (q > 0) {
      totalCount += q;
      totalPrice += q * (Number(item.price) || 0);
    }
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-xs flex mobile-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={panelStyle}
        className="bg-white w-full sm:max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200 mobile-sheet-panel safe-bottom"
      >
        <SheetHandle onClose={onClose} dragHandlers={handleDragHandlers} movedRef={movedRef} />
        <div
          {...surfaceDragHandlers}
          className="relative h-44 sm:h-52 shrink-0 bg-stone-200 touch-none"
        >
          <img
            src={coverSrc}
            alt={place.name}
            onError={(e) => {
              if (e.currentTarget.src !== fallbackSrc && !e.currentTarget.dataset.fallbackApplied) {
                e.currentTarget.dataset.fallbackApplied = '1';
                e.currentTarget.src = fallbackSrc;
              }
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

          <button
            type="button"
            aria-label="Đóng chi tiết"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Yêu thích"
            onClick={() => onToggleFavorite(place.id)}
            className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm transition cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                place.favorite ? 'fill-rose-400 text-rose-400' : 'text-white'
              }`}
            />
            <span>{place.favorite ? 'Đã thích' : 'Yêu thích'}</span>
          </button>

          <div className="absolute bottom-3.5 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-terracotta-500 text-white text-[11px] font-semibold">
                {place.category}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {Number(place.rating).toFixed(1)}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">{place.name}</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Địa chỉ chi tiết
                </p>
                <p className="text-sm font-semibold text-espresso mt-0.5 leading-snug">
                  {place.address}
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  {place.direction || 'Chưa có ghi chú chỉ đường'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-600 pt-1 border-t border-stone-200/70">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                <span>{place.hours || 'Chưa cập nhật giờ mở cửa'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-stone-400" />
                <span className="font-semibold text-terracotta-600">{stats.label}</span>
              </span>
            </div>

            {place.note && place.note.trim() && (
              <div className="text-xs bg-amber-50 border border-amber-200/80 text-amber-900 rounded-xl px-3 py-2 flex items-start gap-2">
                <StickyNote className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>{place.note}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onCopyAddress(place)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-espresso transition cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-stone-500" />
                <span>Sao chép địa chỉ</span>
              </button>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-espresso transition"
              >
                <Navigation className="w-3.5 h-3.5 text-terracotta-500" />
                <span>Tìm trên Google Maps</span>
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-espresso flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-terracotta-500" />
                  <span>Thực đơn &amp; Giá món</span>
                </h3>
                <p className="text-xs text-stone-500">Bấm + để nhẩm nhanh tổng tiền bữa ăn</p>
              </div>
              <div className="flex items-center bg-stone-100 p-1 rounded-xl text-xs font-semibold">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'food', label: 'Đồ ăn' },
                  { id: 'drink', label: 'Đồ uống' },
                ].map((tab) => {
                  const isActive = menuFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onMenuFilterChange(tab.id)}
                      className={
                        isActive
                          ? 'px-2.5 py-1 rounded-lg bg-white text-espresso shadow-xs transition cursor-pointer'
                          : 'px-2.5 py-1 rounded-lg text-stone-500 hover:text-espresso transition cursor-pointer'
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-stone-100 border border-stone-200/80 rounded-2xl overflow-hidden bg-white">
              {filteredMenu.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-400">
                  Không có món nào trong mục này.
                </div>
              ) : (
                filteredMenu.map((item) => {
                  const qty = billQty[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-stone-50/90 transition"
                    >
                      <div
                        onClick={() => onOpenDish(item)}
                        className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer group/dish"
                      >
                        {item.photo ? (
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-stone-200 bg-stone-100 group-hover/dish:ring-2 group-hover/dish:ring-terracotta-300 transition">
                            <img
                              src={item.photo}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl shrink-0 border border-stone-200/80 bg-stone-50 flex items-center justify-center text-stone-300 group-hover/dish:border-terracotta-300 transition">
                            {item.type === 'drink' ? (
                              <CupSoda className="w-5 h-5" />
                            ) : (
                              <Utensils className="w-5 h-5" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-semibold text-espresso group-hover/dish:text-terracotta-600 transition">
                              {item.name}
                            </span>
                            {item.signature && (
                              <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                                Món tủ
                              </span>
                            )}
                          </div>
                          {item.desc && (
                            <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                              {item.desc}
                            </p>
                          )}
                          <p className="text-xs font-bold text-terracotta-600 mt-0.5">
                            {formatDishPrice(item.price)}{' '}
                            <span className="text-[10px] font-medium text-stone-400 ml-1">
                              • Bấm xem chi tiết
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {qty > 0 && (
                          <>
                            <button
                              type="button"
                              aria-label="Giảm số lượng"
                              onClick={() => onDecrementBill(item.id)}
                              className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-espresso flex items-center justify-center font-bold transition cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-espresso">
                              {qty}
                            </span>
                          </>
                        )}
                        <button
                          type="button"
                          aria-label="Thêm vào nhẩm tính"
                          onClick={() => onIncrementBill(item.id)}
                          className="touch-target w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-terracotta-50 hover:bg-terracotta-500 text-terracotta-600 hover:text-white border border-terracotta-200 hover:border-terracotta-500 flex items-center justify-center font-bold transition cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 bg-stone-50 border-t border-stone-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div>
              <p className="text-[11px] text-stone-500 font-medium">
                Nhẩm tính hóa đơn (<span>{totalCount}</span> món)
              </p>
              <p className="text-base font-extrabold text-terracotta-600">
                {formatVND(totalPrice)}
              </p>
            </div>
            {totalCount > 0 && (
              <button
                type="button"
                onClick={onClearBill}
                className="text-xs text-stone-500 hover:text-espresso underline cursor-pointer"
              >
                Xóa chọn
              </button>
            )}
          </div>

          {!readOnlyMode && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(place.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs sm:text-sm font-semibold text-espresso transition cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Sửa quán</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(place)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs sm:text-sm font-semibold text-red-700 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Xóa</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
