import { type RefObject, useEffect, useState } from 'react';

/** An element's CSS size, and the device pixels in each of its pixels. */
export interface ElementSize {
  width: number;
  height: number;
  dpr: number;
}

/** The element's size, kept current. `onMeasure` runs at every measurement,
 *  before the render that shows it; pass a function that never changes. */
export function useElementSize<E extends HTMLElement>(
  ref: RefObject<E | null>,
  onMeasure?: (el: E, size: ElementSize) => void,
): ElementSize {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0, dpr: 1 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const next = { width: el.clientWidth, height: el.clientHeight, dpr: window.devicePixelRatio || 1 };
      onMeasure?.(el, next);
      setSize(next);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, onMeasure]);
  return size;
}
