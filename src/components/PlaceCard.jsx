import { Clock, Heart, MapPin, Star } from 'lucide-react';
import { formatDishPrice, getCoverSrc, getPriceStats } from '../utils/format';
import { extractStreetsFromAddress, getOpenStatus } from '../utils/filters';

export default function PlaceCard({ place, onSelect, onToggleFavorite, viewMode = 'cards' }) {
  const stats = getPriceStats(place);
  const openStatus = getOpenStatus(place.hours);
  const menu = place.menu || [];
  const previewItems = menu
    .slice()
    .sort((a, b) => Number(Boolean(b.signature)) - Number(Boolean(a.signature)))
    .slice(0, 3);
  const remainingCount = Math.max(0, menu.length - previewItems.length);
  const coverSrc = getCoverSrc(place.coverId, place.customCover);
  const fallbackSrc = getCoverSrc(place.coverId || 'cafe', '');
  const streetSummary = extractStreetsFromAddress(place.address).join(' • ') || place.address;

  const handleImgError = (e) => {
    if (e.currentTarget.src !== fallbackSrc && !e.currentTarget.dataset.fallbackApplied) {
      e.currentTarget.dataset.fallbackApplied = '1';
      e.currentTarget.src = fallbackSrc;
    }
  };

  if (viewMode === 'compact') {
    return (
      <article
        onClick={() => onSelect(place.id)}
        className="card-hover bg-white rounded-2xl border border-stone-200/80 p-2.5 flex items-center gap-3 cursor-pointer group"
      >
        <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl bg-stone-200 overflow-hidden shrink-0">
          <img
            src={coverSrc}
            alt={place.name}
            onError={handleImgError}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-extrabold text-espresso group-hover:text-terracotta-600 transition leading-snug line-clamp-1">
              {place.name}
            </h3>
            <button
              type="button"
              aria-label="Đánh dấu yêu thích"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(place.id);
              }}
              className="p-1 -m-1 rounded-full hover:bg-stone-100 shrink-0 transition cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  place.favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-400'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-stone-600 min-w-0">
            <MapPin className="w-3 h-3 text-terracotta-500 shrink-0" />
            <span className="truncate">{streetSummary}</span>
            <span className="text-stone-300 shrink-0">•</span>
            <span className="shrink-0 text-stone-500">{menu.length} món</span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-espresso">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {Number(place.rating).toFixed(1)}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-terracotta-50 text-terracotta-600 text-[11px] font-bold">
              {stats.label}
            </span>
            {openStatus.isOpen !== null && (
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  openStatus.isOpen
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                    : 'bg-stone-100 text-stone-500 border border-stone-200/80'
                }`}
              >
                {openStatus.label}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (viewMode === 'grid') {
    return (
      <article
        onClick={() => onSelect(place.id)}
        className="card-hover bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col cursor-pointer group"
      >
        <div className="relative aspect-[4/3] bg-stone-200 overflow-hidden">
          <img
            src={coverSrc}
            alt={place.name}
            onError={handleImgError}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

          <button
            type="button"
            aria-label="Đánh dấu yêu thích"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(place.id);
            }}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs transition cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                place.favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-400'
              }`}
            />
          </button>

          <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-1 text-white">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/50 backdrop-blur-xs text-[10px] font-bold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {Number(place.rating).toFixed(1)}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-terracotta-500/95 text-white text-[10px] font-bold shadow-xs truncate max-w-[65%]">
              {stats.label}
            </span>
          </div>
        </div>

        <div className="p-2.5 sm:p-3 flex-1 flex flex-col gap-1">
          <h3 className="text-[13px] sm:text-sm font-extrabold text-espresso group-hover:text-terracotta-600 transition leading-snug line-clamp-2">
            {place.name}
          </h3>
          <div className="flex items-center gap-1 text-[11px] text-stone-600 min-w-0">
            <MapPin className="w-3 h-3 text-terracotta-500 shrink-0" />
            <span className="truncate">{streetSummary}</span>
          </div>
          <div className="mt-auto pt-1 flex items-center justify-between gap-1 text-[10px] text-stone-500">
            <span>{menu.length} món</span>
            {openStatus.isOpen !== null && (
              <span
                className={`px-1.5 py-0.5 rounded-md font-bold ${
                  openStatus.isOpen
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-stone-100 text-stone-500'
                }`}
              >
                {openStatus.label}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(place.id)}
      className="card-hover bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col cursor-pointer group"
    >
      <div className="relative aspect-[4/3] bg-stone-200 overflow-hidden">
        <img
          src={coverSrc}
          alt={place.name}
          onError={handleImgError}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-espresso text-[11px] font-bold shadow-xs">
          {place.category}
        </span>

        <button
          type="button"
          aria-label="Đánh dấu yêu thích"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(place.id);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs transition cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              place.favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-400'
            }`}
          />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/50 backdrop-blur-xs text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {Number(place.rating).toFixed(1)}
          </span>
          <span className="px-2.5 py-0.5 rounded-lg bg-terracotta-500/95 text-white text-xs font-bold shadow-xs">
            {stats.label}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h3 className="text-base font-extrabold text-espresso group-hover:text-terracotta-600 transition leading-snug">
            {place.name}
          </h3>
          <div className="flex items-start gap-1.5 mt-1.5 text-xs text-stone-600">
            <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0 mt-0.5" />
            <span className="line-clamp-2 leading-relaxed">{place.address}</span>
          </div>
          {place.hours && (
            <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-stone-500">
              <div className="flex items-center gap-1.5 min-w-0">
                <Clock className="w-3 h-3 text-stone-400 shrink-0" />
                <span className="truncate">{place.hours}</span>
              </div>
              {openStatus.isOpen !== null && (
                <span
                  className={`shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    openStatus.isOpen
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                      : 'bg-stone-100 text-stone-500 border border-stone-200/80'
                  }`}
                >
                  {openStatus.label}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-stone-100 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Món nổi bật
          </p>
          {previewItems.length > 0 ? (
            previewItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-stone-700 truncate flex items-center gap-1">
                  {item.signature && <span className="text-amber-500 text-[10px]">★</span>}
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-bold text-espresso shrink-0">
                  {formatDishPrice(item.price)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs text-stone-400 italic">Chưa có món trong thực đơn</p>
          )}
          {remainingCount > 0 ? (
            <p className="text-[11px] font-semibold text-terracotta-600 pt-0.5">
              + Xem thêm {remainingCount} món khác &amp; tính tiền →
            </p>
          ) : (
            <p className="text-[11px] font-semibold text-terracotta-600 pt-0.5">
              Xem chi tiết quán &amp; chỉ đường →
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
