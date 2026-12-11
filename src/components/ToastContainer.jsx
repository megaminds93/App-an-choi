export default function ToastContainer({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 pointer-events-none safe-bottom">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-enter bg-espresso text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-opacity duration-200 ${
            toast.fading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
