import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Dices, Download, Heart, Plus, Smartphone } from 'lucide-react';

export function usePwaInstall() {
  const deferredPromptRef = useRef(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      deferredPromptRef.current = event;
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstall(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return false;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPromptRef.current = null;
      setCanInstall(false);
      return choice?.outcome === 'accepted';
    } catch (e) {
      deferredPromptRef.current = null;
      setCanInstall(false);
      return false;
    }
  }, []);

  return { canInstall, promptInstall };
}

export default function Layout({
  header,
  children,
  activeTab = 'explore',
  onSelectTab,
  onOpenPicker,
  onOpenAdd,
  readOnlyMode = false,
  favCount = 0,
  canInstallPwa = false,
  onInstallPwa,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      {header}

      {canInstallPwa && (
        <div className="bg-terracotta-50 border-b border-terracotta-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm font-medium text-espresso">
              <Smartphone className="w-4 h-4 text-terracotta-500 shrink-0" />
              <span className="truncate">Cài Sổ Tay Quán Ngon ra màn hình chính Android</span>
            </div>
            <button
              type="button"
              onClick={onInstallPwa}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cài đặt</span>
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 sm:pb-8 space-y-5">
        {children}
      </main>

      <nav
        aria-label="Điều hướng di động"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 safe-bottom"
      >
        <div className={`grid ${readOnlyMode ? 'grid-cols-3' : 'grid-cols-4'} h-16 px-1`}>
          <button
            type="button"
            onClick={() => onSelectTab?.('explore')}
            aria-current={activeTab === 'explore' ? 'page' : undefined}
            className={`touch-target flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
              activeTab === 'explore'
                ? 'text-terracotta-600'
                : 'text-stone-500 hover:text-espresso'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span>Khám phá</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab?.('favorites')}
            aria-current={activeTab === 'favorites' ? 'page' : undefined}
            className={`touch-target relative flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
              activeTab === 'favorites'
                ? 'text-terracotta-600'
                : 'text-stone-500 hover:text-espresso'
            }`}
          >
            <span className="relative inline-flex">
              <Heart
                className={`w-5 h-5 ${activeTab === 'favorites' ? 'fill-terracotta-500 text-terracotta-600' : ''}`}
              />
              {favCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {favCount > 99 ? '99+' : favCount}
                </span>
              )}
            </span>
            <span>Yêu thích</span>
          </button>

          <button
            type="button"
            onClick={onOpenPicker}
            className="touch-target flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold text-stone-600 hover:text-amber-700 transition cursor-pointer"
          >
            <Dices className="w-5 h-5 text-amber-600" />
            <span>Quay quán</span>
          </button>

          {!readOnlyMode && (
            <button
              type="button"
              onClick={onOpenAdd}
              className="touch-target flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold text-terracotta-600 hover:text-terracotta-700 transition cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-terracotta-500 text-white flex items-center justify-center shadow-xs">
                <Plus className="w-4 h-4" />
              </span>
              <span>Thêm quán</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
