import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState, type WheelEvent } from 'react';

/** What a pointer does to a view of kind `V`. */
export interface PointerViewOptions<V> {
  /** Where the view starts, and what 0 puts it back to. */
  home: V;
  /** `now` once the pointer has gone (dx, dy) CSS pixels since it pressed on `from`. */
  drag(now: V, from: V, dx: number, dy: number): V;
  /** What a wheel event asking for `factor` times the zoom does to the view.
   *  Anything read off the event is read here, not in the function returned. */
  wheel(e: WheelEvent<HTMLElement>, factor: number): (now: V) => V;
}

const isReset = (e: globalThis.KeyboardEvent) => e.key === '0' && !e.metaKey && !e.ctrlKey && !e.altKey;

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

/** A view moved by dragging, zoomed by the wheel, and reset by 0, with the
 *  handlers that do it for the element showing it. */
export function usePointerView<V>({ home, drag, wheel }: PointerViewOptions<V>) {
  const [view, setView] = useState(home);
  const press = useRef<{ id: number; x: number; y: number; from: V } | null>(null);
  const hovered = useRef(false);
  const release = () => {
    press.current = null;
  };

  // 0 resets the view while the pointer is over it, as Mod+0 resets a lab's
  // zoom; with the view focused instead, its own key handler does.
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (hovered.current && isReset(e) && !isTyping(e.target)) setView(home);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [home]);

  const handlers = {
    onWheel: (e: WheelEvent<HTMLElement>) => setView(wheel(e, Math.exp(-e.deltaY * 0.0015))),
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: view };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p || p.id !== e.pointerId) return;
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
      setView((now) => drag(now, p.from, dx, dy));
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onPointerEnter: () => {
      hovered.current = true;
    },
    onPointerLeave: () => {
      hovered.current = false;
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (!isReset(e.nativeEvent) || hovered.current) return;
      e.preventDefault();
      setView(home);
    },
    tabIndex: 0,
    'aria-keyshortcuts': '0',
  };
  return { view, handlers };
}
