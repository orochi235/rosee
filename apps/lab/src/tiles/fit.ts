import { cutExtent, sheetWindow, type Toolpaths } from 'rosee';

/** The part of the sheet the output shows at zoom 1, mm: its center and
 *  half-size. */
export interface Fit {
  center: [number, number];
  half: [number, number];
}

export function fitSheet(t: Toolpaths): Fit {
  const cut = cutExtent(t);
  const { u, v } = sheetWindow(t.surface, [cut.v[0] - 1, cut.v[1] + 1], Math.max(1, cut.radius) * 1.05);
  return { center: [(u[0] + u[1]) / 2, (v[0] + v[1]) / 2], half: [(u[1] - u[0]) / 2, (v[1] - v[0]) / 2] };
}
