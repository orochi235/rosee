import type { Issue } from '../issue.js';
import { jobIssues, type JobPath, passCount } from '../job/job.js';
import { turnsWork } from '../machine/engine.js';
import { flatFace, surfaceIssues, type SurfacePath } from '../surface/surface.js';
import { SAMPLE_BUDGET, SAMPLES_PER_TURN, type Settings } from './settings.js';

export type SettingPath = 'samplesPerTurn' | 'engine.stroke' | 'chuck' | 'surface' | SurfacePath | JobPath;
export type SettingIssue = Issue<SettingPath>;

export interface LegalSettings {
  /** The settings with everything in `changed` put right; the ones passed
   *  in when nothing was. */
  settings: Settings;
  /** What the machine cannot have fitted, taken off or set back. */
  changed: SettingIssue[];
  /** What still stops `settings` from cutting: values out of range, which
   *  have no one right answer. */
  refused: SettingIssue[];
}

/** What the machine in `s` may have fitted, and which of its values are out
 *  of range. A rubber that cannot reach its rosette is not caught here; only
 *  solving the swing finds that. */
export function legalSettings(s: Settings): LegalSettings {
  const changed: SettingIssue[] = [];
  let settings = s;
  const change = (setting: SettingPath, message: string, next: Partial<Settings>) => {
    changed.push({ setting, message });
    settings = { ...settings, ...next };
  };
  if (!turnsWork(s.engine)) {
    if (s.surface.kind !== 'flat')
      change('surface', 'a straight-line engine cuts a flat face: set the surface to flat', { surface: flatFace });
    if (s.chuck)
      change('chuck', 'a straight-line engine holds the work on its carriage, with no chuck: remove the chuck', { chuck: null });
  }
  if (!settings.chuck) {
    if (s.job.wheelCount !== 1)
      change('job.wheelCount', 'wheel divisions need a chuck: fit one, or set them back to 1', { job: { ...settings.job, wheelCount: 1 } });
    if (s.job.eccentricityStep !== 0)
      change('job.eccentricityStep', 'an eccentricity step needs a chuck: fit one, or set it back to 0', {
        job: { ...settings.job, eccentricityStep: 0 },
      });
  }
  return { settings, changed, refused: outOfRange(settings) };
}

function outOfRange(s: Settings): SettingIssue[] {
  const issues: SettingIssue[] = [];
  const n = s.samplesPerTurn;
  const { min, max } = SAMPLES_PER_TURN;
  if (!(Number.isInteger(n) && n >= min && n <= max))
    issues.push({ setting: 'samplesPerTurn', message: `samplesPerTurn must be a whole number from ${min} to ${max}, got ${n}` });
  issues.push(...jobIssues(s.job));
  // The total means something only once both its factors do.
  const total = issues.length === 0 ? passCount(s.job) * (n + 1) : 0;
  if (total > SAMPLE_BUDGET)
    issues.push({
      setting: 'samplesPerTurn',
      message: `the job needs ${total.toLocaleString('en-US')} samples, over the budget of ${SAMPLE_BUDGET.toLocaleString('en-US')}: cut fewer passes or fewer samples per turn`,
    });
  issues.push(...surfaceIssues(s.surface));
  if (s.engine.kind === 'straight' && !(s.engine.stroke > 0))
    issues.push({ setting: 'engine.stroke', message: `the carriage's stroke must be positive, got ${s.engine.stroke}` });
  return issues;
}
