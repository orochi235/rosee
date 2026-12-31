import type { RefObject } from 'react';
import { type ElementSize, useElementSize } from './useElementSize';

/** A pixel of the canvas for every device pixel it covers. */
function matchPixels(canvas: HTMLCanvasElement, { width, height, dpr }: ElementSize) {
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
}

/** A canvas's size, kept current, its backing store resized to match. */
export const useCanvasSize = (ref: RefObject<HTMLCanvasElement | null>): ElementSize => useElementSize(ref, matchPixels);
