import type { Fit } from '../tiles/fit';
import { usePointerView } from './usePointerView';

interface Zoomed {
  zoom: number;
  /** How far the view is panned from the fit's center, mm. */
  pan: [number, number];
}

const HOME: Zoomed = { zoom: 1, pan: [0, 0] };

/** The direct child of `container` holding `target`: the pane the pointer is
 *  over when the container shows several side by side. */
function paneUnder(container: HTMLElement, target: EventTarget): Element {
  for (const child of container.children) if (child.contains(target as Node)) return child;
  return container;
}

/** A pan and zoom over the sheet, in mm: the point at each pane's center and
 *  how much a CSS pixel spans. `fit` is what to show at zoom 1, and `size`
 *  one pane's size. */
export function useView(fit: Fit, size: { width: number; height: number }) {
  const fitPerPixel = Math.max((2 * fit.half[0]) / Math.max(1, size.width), (2 * fit.half[1]) / Math.max(1, size.height));
  const { view, handlers } = usePointerView<Zoomed>({
    home: HOME,
    drag: (now, from, dx, dy) => {
      const mm = fitPerPixel / now.zoom;
      return { ...now, pan: [from.pan[0] - dx * mm, from.pan[1] + dy * mm] };
    },
    wheel: (e, factor) => {
      const rect = paneUnder(e.currentTarget, e.target).getBoundingClientRect();
      const px = e.clientX - rect.left - rect.width / 2;
      const py = rect.height / 2 - (e.clientY - rect.top);
      return ({ zoom, pan: [cx, cy] }) => {
        const next = Math.min(200, Math.max(0.5, zoom * factor));
        // Keep the point under the cursor where it is.
        const d = fitPerPixel / zoom - fitPerPixel / next;
        return { zoom: next, pan: [cx + px * d, cy + py * d] };
      };
    },
  });
  const center: [number, number] = [fit.center[0] + view.pan[0], fit.center[1] + view.pan[1]];
  return { view: { center, mmPerPixel: fitPerPixel / view.zoom }, handlers };
}
