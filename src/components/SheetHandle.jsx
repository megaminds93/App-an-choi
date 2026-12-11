import { useCallback, useRef, useState } from 'react';

export function useSheetDismiss(onClose) {
  const startYRef = useRef(null);
  const startTimeRef = useRef(0);
  const dragYRef = useRef(0);
  const movedRef = useRef(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const resetDrag = useCallback(() => {
    startYRef.current = null;
    dragYRef.current = 0;
    setDragY(0);
    setIsDragging(false);
  }, []);

  const onTouchStart = useCallback((e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    startYRef.current = touch.clientY;
    startTimeRef.current = Date.now();
    dragYRef.current = 0;
    movedRef.current = false;
    setIsDragging(true);
  }, []);

  const onTouchMove = useCallback((e) => {
    if (startYRef.current === null) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    const delta = touch.clientY - startYRef.current;
    if (delta > 6) {
      movedRef.current = true;
    }
    const clamped = Math.max(0, delta);
    dragYRef.current = clamped;
    setDragY(clamped);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (startYRef.current === null) return;
    const elapsed = Date.now() - startTimeRef.current;
    const shouldClose =
      dragYRef.current >= 70 || (dragYRef.current >= 32 && elapsed <= 250);
    resetDrag();
    if (shouldClose) {
      onClose?.();
    }
  }, [onClose, resetDrag]);

  const panelStyle =
    isDragging || dragY > 0
      ? {
          transform: `translateY(${dragY}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s ease-out',
          animation: 'none',
        }
      : undefined;

  return {
    panelStyle,
    movedRef,
    dragHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: resetDrag,
    },
  };
}

export default function SheetHandle({
  onClose,
  dragHandlers,
  movedRef,
  label = 'Vuốt xuống hoặc chạm để đóng',
}) {
  const handleClick = (e) => {
    e.stopPropagation();
    if (movedRef?.current) {
      movedRef.current = false;
      return;
    }
    onClose?.();
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={handleClick}
      {...dragHandlers}
      className="sm:hidden w-full py-2.5 flex items-center justify-center shrink-0 cursor-pointer touch-none active:bg-stone-100/80 transition"
    >
      <span className="w-11 h-1.5 rounded-full bg-stone-300" />
    </button>
  );
}
