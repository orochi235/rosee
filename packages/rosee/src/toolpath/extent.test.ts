import { describe, expect, it } from 'vitest';
import { PRESETS } from '../presets.js';
import { flatFace, sheetWindow } from '../surface/surface.js';
import { cutExtent } from './extent.js';
import { computeToolpaths } from './toolpath.js';

describe('cutExtent', () => {
  it('holds every pass, reaching each side', () => {
    for (const s of [PRESETS.wheel, PRESETS.barrel, PRESETS.lattice]) {
      const t = computeToolpaths({ ...s, samplesPerTurn: 64 });
      const { u, v, radius } = cutExtent(t);
      const points = t.passes.flatMap((p) => Array.from({ length: p.uvh.length / 3 }, (_, i) => [p.uvh[i * 3], p.uvh[i * 3 + 1]]));
      const us = points.map((p) => p[0]).sort((a, b) => a - b);
      const vs = points.map((p) => p[1]).sort((a, b) => a - b);
      expect([u, v]).toEqual([[us[0], us[us.length - 1]], [vs[0], vs[vs.length - 1]]]);
      expect(radius).toBe(points.reduce((r, p) => Math.max(r, Math.hypot(p[0], p[1])), 0));
    }
  });

  it('is nothing at the origin for toolpaths with no passes', () => {
    expect(cutExtent({ passes: [] })).toEqual({ u: [0, 0], v: [0, 0], radius: 0 });
  });
});

describe('sheetWindow', () => {
  it('is a square round the axis, or a barrel’s whole circumference by the length', () => {
    expect(sheetWindow(flatFace, [2, 3], 5)).toEqual({ u: [-5, 5], v: [-5, 5] });
    expect(sheetWindow({ kind: 'cylinder', radius: 2, length: 9 }, [2, 3], 5)).toEqual({ u: [-2 * Math.PI, 2 * Math.PI], v: [2, 3] });
  });
});
