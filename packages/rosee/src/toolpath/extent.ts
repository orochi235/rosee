import type { SheetBounds } from '../surface/surface.js';
import type { Toolpaths } from './toolpath.js';

/** How much of the sheet the graver's tip crosses. */
export interface CutExtent extends SheetBounds {
  /** The farthest the tip gets from the sheet's origin, mm: on a face or a
   *  dome, from the work's axis. */
  radius: number;
}

/** The extent of every pass, bare: a caller that draws round it adds its own
 *  margin. All zero for toolpaths that cut nothing. */
export function cutExtent(t: Pick<Toolpaths, 'passes'>): CutExtent {
  let [u0, u1, v0, v1, radius] = [Infinity, -Infinity, Infinity, -Infinity, 0];
  for (const { uvh } of t.passes) {
    for (let i = 0; i < uvh.length; i += 3) {
      const u = uvh[i];
      const v = uvh[i + 1];
      u0 = Math.min(u0, u);
      u1 = Math.max(u1, u);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
      radius = Math.max(radius, Math.hypot(u, v));
    }
  }
  return u0 <= u1 ? { u: [u0, u1], v: [v0, v1], radius } : { u: [0, 0], v: [0, 0], radius: 0 };
}
