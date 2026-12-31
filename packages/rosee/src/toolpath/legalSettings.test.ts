import { describe, expect, it } from 'vitest';
import { PRESETS } from '../presets.js';
import { legalSettings } from './legalSettings.js';
import type { Settings } from './settings.js';
import { computeToolpaths } from './toolpath.js';

const paths = (issues: { setting: string }[]) => issues.map((i) => i.setting);

/** `s` cut as short as it goes, so whether it computes at all is quick to ask. */
const short = (s: Settings): Settings => ({ ...s, samplesPerTurn: 16 });

describe('legalSettings', () => {
  it('gives back settings with nothing wrong as they are', () => {
    for (const s of Object.values(PRESETS)) expect(legalSettings(s)).toEqual({ settings: s, changed: [], refused: [] });
    expect(legalSettings(PRESETS.wheel).settings).toBe(PRESETS.wheel);
  });

  it('takes off everything a straight-line engine cannot hold, naming each', () => {
    const s: Settings = {
      ...PRESETS.wheel,
      engine: { kind: 'straight', stroke: 30 },
      surface: { kind: 'dome', radius: 30, rim: 20 },
      job: { ...PRESETS.wheel.job, eccentricityStep: 0.5 },
    };
    const legal = legalSettings(s);
    expect(paths(legal.changed)).toEqual(['surface', 'chuck', 'job.wheelCount', 'job.eccentricityStep']);
    expect(legal.refused).toEqual([]);
    expect(legal.settings).toEqual({ ...s, surface: { kind: 'flat' }, chuck: null, job: { ...s.job, wheelCount: 1, eccentricityStep: 0 } });
    expect(s.job.wheelCount).toBe(6);
  });

  it('lists every value out of range, and leaves each as it was', () => {
    const s: Settings = {
      ...PRESETS.swirl,
      surface: { kind: 'cylinder', radius: 0, length: -1 },
      job: { ...PRESETS.swirl.job, step: 0, phaseGroup: 0, indexCount: 1.5 },
      samplesPerTurn: 3,
    };
    const legal = legalSettings(s);
    expect(paths(legal.refused)).toEqual(['samplesPerTurn', 'job.step', 'job.phaseGroup', 'job.indexCount', 'surface.radius', 'surface.length']);
    expect(legal.settings).toBe(s);
  });

  it('names the sample count when the job is over budget', () => {
    const s: Settings = { ...PRESETS.swirl, job: { ...PRESETS.swirl.job, step: 0.001 } };
    expect(paths(legalSettings(s).refused)).toEqual(['samplesPerTurn']);
  });

  it('agrees with computeToolpaths on every engine, chuck, surface, and wheel together', () => {
    const { chuck: eccentric } = PRESETS.wheel;
    for (const engine of [PRESETS.swirl.engine, PRESETS.waves.engine])
      for (const chuck of [null, eccentric, PRESETS.oval.chuck])
        for (const surface of [PRESETS.swirl.surface, PRESETS.barrel.surface, PRESETS.dome.surface])
          for (const wheelCount of [1, 2])
            for (const eccentricityStep of [0, 0.1]) {
              const job = { ...PRESETS.swirl.job, from: 5, to: 6, wheelCount, eccentricityStep };
              const s = short({ ...PRESETS.swirl, engine, chuck, surface, job });
              const { settings, changed } = legalSettings(s);
              const label = JSON.stringify({ engine, chuck, surface, wheelCount, eccentricityStep });
              if (changed.length) expect(() => computeToolpaths(s), label).toThrow(changed[0].message);
              else expect(() => computeToolpaths(s), label).not.toThrow();
              expect(() => computeToolpaths(settings), label).not.toThrow();
              expect(legalSettings(settings).changed, label).toEqual([]);
            }
  });
});
