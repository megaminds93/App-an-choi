/* Lucian UX/UI Prompt #070 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#070 */
import { useEffect, useRef, useState } from 'react';
import '../styles/lucian-070.css';

function getToastTone(message = '') {
  const lower = String(message).toLowerCase();
  if (lower.includes('không') || lower.includes('lỗi') || lower.includes('xóa')) {
    return {
      color: lower.includes('đã xóa') ? 'var(--ux-warn)' : 'var(--ux-danger)',
      icon: (
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <path d="M9 5v5M9 13h.01" />
        </svg>
      ),
    };
  }
  if (lower.includes('đã thêm') || lower.includes('đã lưu') || lower.includes('thành công') || lower.includes('đã cập nhật') || lower.includes('đã sao chép') || lower.includes('đã đồng bộ') || lower.includes('đã khôi phục') || lower.includes('đã tải') || lower.includes('đã cài')) {
    return {
      color: 'var(--ux-mint)',
      icon: (
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <path d="M4 9.4l3.2 3.2L14 5.6" />
        </svg>
      ),
    };
  }
  return {
    color: 'var(--ux-accent)',
    icon: (
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d="M3.5 4.5h11v7h-6l-3 2.5v-2.5h-2z" />
      </svg>
    ),
  };
}

function ToastItem({ toast, index, total, expanded, onDismiss }) {
  const elRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, dx: 0 });
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [leavingSide, setLeavingSide] = useState(0);

  const tone = getToastTone(toast.message);
  const isBack = !expanded && index > 0;
  const offsetY = expanded ? -(index * 62) : -(index * 10);
  const scale = expanded ? 1 : Number((1 - index * 0.06).toFixed(2));
  const opacity =
    toast.fading || leavingSide !== 0
      ? 0
      : isDragging
        ? Math.max(0.2, 1 - Math.abs(dragDx) / 240)
        : index > 2
          ? 0
          : 1;

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, dx: 0 };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {}
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.dx = dx;
    setDragDx(dx);
  };

  const handlePointerEnd = () => {
    if (!dragRef.current.active) return;
    const finalDx = dragRef.current.dx;
    dragRef.current.active = false;
    setIsDragging(false);
    if (Math.abs(finalDx) > 85) {
      setLeavingSide(finalDx > 0 ? 1 : -1);
      if (onDismiss) {
        onDismiss(toast.id);
      }
    } else {
      setDragDx(0);
    }
  };

  const style = {
    '--c': tone.color,
    '--dx': `${dragDx}px`,
    '--y': `${offsetY}px`,
    '--s': scale,
    '--o': opacity,
    '--left': toast.fading ? 0 : (toast.progress ?? 1),
    ...(leavingSide ? { '--dir': leavingSide } : {}),
    zIndex: 50 + (total - index),
  };

  return (
    <div
      ref={elRef}
      role="status"
      className={`u070-t${isBack ? ' back' : ''}${isDragging ? ' drag' : ''}${
        toast.fading || leavingSide ? ' leave' : ''
      }${leavingSide ? ' side' : ''}${expanded ? ' paused' : ''}`}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <span className="u070-ic" aria-hidden="true">
        {tone.icon}
      </span>
      <span className="u070-tx">{toast.message}</span>
      {onDismiss && (
        <button
          type="button"
          className="u070-x"
          aria-label="Đóng thông báo"
          onClick={() => onDismiss(toast.id)}
        >
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
          </svg>
        </button>
      )}
      <span
        className="u070-bar"
        aria-hidden="true"
        style={{
          transition: toast.fading ? 'transform 0.25s linear' : 'transform 2.4s linear',
        }}
      />
    </div>
  );
}

export default function ToastContainer({ toasts = [], onDismiss }) {
  const [expanded, setExpanded] = useState(false);
  const [startedIds, setStartedIds] = useState({});

  useEffect(() => {
    if (!toasts.length) {
      setExpanded(false);
      return;
    }
    const raf = requestAnimationFrame(() => {
      setStartedIds((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const t of toasts) {
          if (!next[t.id]) {
            next[t.id] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [toasts]);

  if (!toasts.length) return null;

  const ordered = [...toasts].reverse();

  return (
    <div
      className="ux u070-zone"
      role="region"
      aria-label="Thông báo"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && ordered.length > 1) setExpanded(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setExpanded(false);
      }}
      onClick={(e) => {
        if (!e.target.closest('button') && ordered.length > 1) {
          setExpanded((v) => !v);
        }
      }}
    >
      <div className="u070-stack">
        {ordered.map((toast, idx) => (
          <ToastItem
            key={toast.id}
            toast={{
              ...toast,
              progress: startedIds[toast.id] ? 0 : 1,
            }}
            index={idx}
            total={ordered.length}
            expanded={expanded}
            onDismiss={onDismiss}
          />
        ))}
      </div>
    </div>
  );
}
