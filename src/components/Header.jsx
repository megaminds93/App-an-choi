import { Cloud, Dices, Plus, UtensilsCrossed } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import {
  ChristmasFairyLights,
  ChristmasSantaHat,
  ChristmasToggle,
} from './ChristmasDecor';

export default function Header({
  isCloudConnected,
  readOnlyMode,
  onOpenSync,
  onOpenPicker,
  onOpenAdd,
  isChristmas = false,
  onToggleChristmas,
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/80 safe-top">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-xl bg-terracotta-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <UtensilsCrossed className="w-5 h-5" />
            {isChristmas && <ChristmasSantaHat />}
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-espresso truncate leading-tight">
              Hôm nay ăn gìiiiiii
            </h1>
            <p className="text-[11px] sm:text-xs text-stone-500 truncate leading-tight">
              {isChristmas
                ? 'Giáng sinh ấm áp — lưu menu, giá món & địa chỉ'
                : 'Lưu menu, giá món & địa chỉ — không còn đắn đo ăn gì'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleChristmas && (
            <ChristmasToggle enabled={isChristmas} onToggle={onToggleChristmas} />
          )}
          <ThemeToggle />

          {!readOnlyMode && (
            <button
              type="button"
              onClick={onOpenSync}
              title="Chia sẻ & Đồng bộ nhiều máy"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 font-semibold text-xs sm:text-sm transition cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isCloudConnected ? 'bg-emerald-500' : 'bg-stone-400'
                }`}
              />
              <Cloud className="w-4 h-4 text-stone-600" />
              <span className="hidden md:inline">Đồng bộ</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPicker}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs sm:text-sm transition cursor-pointer"
          >
            <Dices className="w-4 h-4 text-amber-600" />
            <span>Hôm nay ăn gì?</span>
          </button>

          {!readOnlyMode && (
            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold text-xs sm:text-sm shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Thêm quán</span>
              <span className="sm:hidden">Thêm</span>
            </button>
          )}
        </div>
      </div>
      {isChristmas && <ChristmasFairyLights />}
    </header>
  );
}
