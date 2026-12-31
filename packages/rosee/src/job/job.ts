import type { Issue } from '../issue.js';

/** One turn of the spindle with the cutter at one setting. Angles in
 *  degrees: `phase` turns the rosette against the work, `pumpPhase` the
 *  pumping rosette, `index` the work on the division plate. */
export interface Pass {
  /** Where the cutter is set: the radius on a face, the distance along a
   *  barrel, the arc from a dome's pole; mm. */
  at: number;
  depth: number;
  phase: number;
  pumpPhase: number;
  index: number;
  /** Degrees added to the chuck's wheel. */
  wheel: number;
  /** Mm added to the chuck's eccentricity. */
  eccentricity: number;
}

/** A program of passes, as the lab edits it: the cutter steps from `from`
 *  to `to` by `step` mm, each a `Pass.at`; every `phaseGroup` passes the rosette is
 *  phased on by `phaseStep`°, the pump by `pumpPhaseStep`° every pass; and
 *  the whole sweep repeats at `indexCount` even divisions of the work, and
 *  within each at `wheelCount` even turns of the chuck's wheel. The chuck's
 *  eccentricity grows by `eccentricityStep` mm every pass. */
export interface Job {
  from: number;
  to: number;
  step: number;
  depth: number;
  phaseStep: number;
  phaseGroup: number;
  pumpPhaseStep: number;
  indexCount: number;
  wheelCount: number;
  eccentricityStep: number;
}

export type JobPath = `job.${keyof Job}`;

/** The job's values that are out of range. */
export function jobIssues(job: Job): Issue<JobPath>[] {
  const issues: Issue<JobPath>[] = [];
  const need = (ok: boolean, key: keyof Job, must: string) => {
    if (!ok) issues.push({ setting: `job.${key}`, message: `job ${key} must be ${must}, got ${job[key]}` });
  };
  need(job.to === job.from || job.step > 0, 'step', 'positive');
  need(job.phaseGroup >= 1, 'phaseGroup', 'at least 1');
  need(Number.isInteger(job.indexCount) && job.indexCount >= 1, 'indexCount', 'a whole number at least 1');
  need(Number.isInteger(job.wheelCount) && job.wheelCount >= 1, 'wheelCount', 'a whole number at least 1');
  need(Number.isFinite(job.eccentricityStep), 'eccentricityStep', 'a number');
  return issues;
}

/** How many passes the job expands to, without expanding it. */
export function passCount(job: Job): number {
  const [issue] = jobIssues(job);
  if (issue) throw new Error(issue.message);
  return job.indexCount * job.wheelCount * sweepCount(job);
}

const sweepCount = (job: Job): number =>
  job.to === job.from ? 1 : Math.floor(Math.abs(job.to - job.from) / job.step + 1e-9) + 1;

export function expandJob(job: Job): Pass[] {
  passCount(job);
  const count = sweepCount(job);
  const dir = job.to >= job.from ? 1 : -1;
  const passes: Pass[] = [];
  for (let k = 0; k < job.indexCount; k++) {
    for (let w = 0; w < job.wheelCount; w++) {
      for (let i = 0; i < count; i++) {
        passes.push({
          at: job.from + dir * i * job.step,
          depth: job.depth,
          phase: job.phaseStep * Math.floor(i / job.phaseGroup),
          pumpPhase: job.pumpPhaseStep * i,
          index: (360 * k) / job.indexCount,
          wheel: (360 * w) / job.wheelCount,
          eccentricity: job.eccentricityStep * i,
        });
      }
    }
  }
  return passes;
}
