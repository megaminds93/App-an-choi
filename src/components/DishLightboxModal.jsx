import { CupSoda, Plus, Utensils, X } from 'lucide-react';
import { formatDishPrice } from '../utils/format';
import SheetHandle, { useSheetDismiss } from './SheetHandle';

export default function DishLightboxModal({ dish, onClose, onQuickAdd }) {
  const { panelStyle, handleDragHandlers, surfaceDragHandlers, movedRef } =
    useSheetDismiss(onClose);

  if (!dish) return null;

  const desc =
    dish.desc && dish.desc.trim()
      ? dish.desc
      : 'Chưa có mô tả chi tiết cho món này — bạn có thể bấm "Sửa quán" để thêm mô tả và ảnh riêng.';

  return (
    <div
      className="fixed inset-0 z-[65] bg-espresso/70 backdrop-blur-xs flex mobile-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={panelStyle}
        className="bg-white w-full sm:max-w-sm overflow-hidden shadow-2xl border border-stone-200 mobile-sheet-panel safe-bottom"
      >
        <SheetHandle onClose={onClose} dragHandlers={handleDragHandlers} movedRef={movedRef} />
        <div
          {...surfaceDragHandlers}
          className="relative bg-stone-900/5 max-h-80 w-full flex items-center justify-center overflow-hidden min-h-[160px] touch-none"
        >
          {dish.photo ? (
            <img
              src={dish.photo}
              alt={dish.name}
              className="w-full max-h-80 object-contain bg-stone-100"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-stone-400 gap-2 p-6 text-center">
              {dish.type === 'drink' ? (
                <CupSoda className="w-12 h-12 text-stone-300" />
              ) : (
                <Utensils className="w-12 h-12 text-stone-300" />
              )}
              <span className="text-xs font-medium">Chưa có ảnh riêng cho món này</span>
            </div>
          )}

          <button
            type="button"
            aria-label="Đóng chi tiết món"
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-espresso text-[11px] font-bold shadow-xs">
            {dish.type === 'drink' ? 'Đồ uống' : 'Đồ ăn'}
          </span>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-extrabold text-espresso leading-snug">{dish.name}</h3>
            <span className="text-base font-extrabold text-terracotta-600 shrink-0">
              {formatDishPrice(dish.price)}
            </span>
          </div>

          <div className="rounded-xl bg-stone-50 border border-stone-200/80 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
              Mô tả món
            </p>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">{desc}</p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onQuickAdd(dish.id)}
              className="touch-target flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm vào nhẩm tính</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
