import { useEffect, useState } from 'react';
import { Cloud, CloudUpload, Eye, RefreshCw, Share2, Users, X } from 'lucide-react';
import SheetHandle, { useSheetDismiss } from './SheetHandle';

export default function SyncModal({
  isOpen,
  syncMode = 'local',
  cloudUrl,
  bookId = 'default',
  readOnlyMode,
  lastSyncedAt,
  onClose,
  onConnect,
  onDisconnect,
  onPull,
  onCopyLink,
}) {
  const [urlInput, setUrlInput] = useState(cloudUrl || '');
  const { panelStyle, handleDragHandlers, movedRef } = useSheetDismiss(onClose);

  useEffect(() => {
    if (isOpen) {
      setUrlInput(cloudUrl || '');
    }
  }, [isOpen, cloudUrl]);

  if (!isOpen) return null;

  const isFirestore = syncMode === 'firestore';
  const isRtdb = syncMode === 'rtdb';
  const isCloudActive = isFirestore || isRtdb;

  const statusTitle = isFirestore
    ? readOnlyMode
      ? 'Đang xem realtime (Firebase Firestore)'
      : 'Đang đồng bộ realtime (Firestore + Storage)'
    : isRtdb
    ? readOnlyMode
      ? 'Đang xem danh sách chia sẻ (Cloud RTDB)'
      : 'Đang đồng bộ Cloud (Firebase RTDB)'
    : 'Chế độ lưu trên máy (IndexedDB Offline)';

  const timeStr = lastSyncedAt
    ? `Cập nhật lúc ${lastSyncedAt.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : 'Đã kết nối';

  const statusSub = isFirestore
    ? `${timeStr} • Tự động đồng bộ tức thì (Sổ: ${bookId})`
    : isRtdb
    ? `${timeStr} • Tự làm mới mỗi 30 giây`
    : 'Chưa cấu hình Firebase — dữ liệu & ảnh vẫn lưu an toàn ngay trên thiết bị này.';

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-xs flex mobile-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={panelStyle}
        className="bg-white w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200 mobile-sheet-panel safe-bottom"
      >
        <SheetHandle onClose={onClose} dragHandlers={handleDragHandlers} movedRef={movedRef} />
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-espresso">
                Chia sẻ &amp; Đồng bộ nhiều máy
              </h2>
              <p className="text-xs text-stone-500">Cập nhật ở máy tính, điện thoại bạn bè tự thấy</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng đồng bộ"
            onClick={onClose}
            className="touch-target p-1.5 text-stone-400 hover:text-espresso rounded-xl transition cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto overscroll-contain space-y-4">
          <div className="rounded-2xl p-3.5 border border-stone-200 bg-stone-50 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-espresso">{statusTitle}</p>
              <p className="text-[11px] text-stone-500 mt-0.5">{statusSub}</p>
            </div>
            {isRtdb && (
              <button
                type="button"
                onClick={onPull}
                className="touch-target shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-espresso transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tải mới</span>
              </button>
            )}
          </div>

          {!isFirestore && (
            <div className="space-y-2">
              <label htmlFor="inputCloudUrl" className="block text-xs font-bold text-stone-700">
                Link Firebase Realtime Database (tùy chọn nhanh)
              </label>
              <input
                id="inputCloudUrl"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm text-espresso focus:outline-none focus:bg-white focus:border-terracotta-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onConnect(urlInput)}
                  className="touch-target flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>Kết nối &amp; Đồng bộ ngay</span>
                </button>
                {isRtdb && (
                  <button
                    type="button"
                    onClick={onDisconnect}
                    className="touch-target px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition cursor-pointer"
                  >
                    Ngắt kết nối
                  </button>
                )}
              </div>
            </div>
          )}

          {isCloudActive && (
            <div className="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200 space-y-2.5">
              <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-emerald-600" />
                <span>Gửi cho bạn bè cùng dùng</span>
              </p>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                Gửi 1 trong 2 link dưới đây cho bạn bè. Mỗi lần bạn thêm quán hoặc sửa giá trên máy
                tính, máy bạn bè sẽ tự động cập nhật!
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCopyLink('view')}
                  className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-900 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Sao chép link Chỉ xem</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCopyLink('edit')}
                  className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-900 transition cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Sao chép link Cùng chỉnh sửa</span>
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-3.5 space-y-1.5 text-xs text-stone-700">
            <p className="font-bold text-amber-900">
              Cách bật Firestore Realtime &amp; Storage (hoặc RTDB miễn phí):
            </p>
            <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
              <li>
                Vào <strong>console.firebase.google.com</strong> → tạo project miễn phí, bật{' '}
                <strong>Firestore Database</strong> &amp; <strong>Storage</strong>.
              </li>
              <li>
                Sao chép <code>.env.example</code> thành <code>.env</code> và điền các biến{' '}
                <code>VITE_FIREBASE_*</code> rồi rebuild để bật đồng bộ realtime <code>onSnapshot</code>.
              </li>
              <li>
                Hoặc dùng nhanh <strong>Realtime Database</strong> (Test mode) và dán link{' '}
                <code>https://...firebasedatabase.app</code> vào ô phía trên.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
