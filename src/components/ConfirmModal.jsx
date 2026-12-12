export default function ConfirmModal({ confirmState, onCancel, onConfirm }) {
  if (!confirmState) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-espresso/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl border border-stone-200 space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-base font-extrabold text-espresso">{confirmState.title}</h3>
          <p className="text-sm text-stone-600">{confirmState.message}</p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition cursor-pointer"
          >
            {confirmState.cancelLabel || 'Hủy'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            {confirmState.confirmLabel || 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
}
