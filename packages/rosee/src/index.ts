export { deg, rad, TAU } from './angle.js';
export { CONTACT_SAMPLES, type ContactTable, contactTable, reachAt, type Rubber, rubberReach } from './contact/table.js';
export { type Cutter, grooveWidth } from './cutter/cutter.js';
export { type SvgOptions, toolpathsSvg } from './export/svg.js';
export { expandJob, type Job, type Pass, passCount } from './job/job.js';
export { type Chuck, eccentricityOf, slideAt, wheelOf } from './machine/chuck.js';
export { carriageAt, type Engine, roseEngine, turnsWork } from './machine/engine.js';
export {
  carriageToHeadstock,
  chuckToHeadstock,
  headstockToCarriage,
  chuckToWork,
  headstockToChuck,
  headstockToMachine,
  machineToHeadstock,
  type Vec2,
  workToChuck,
} from './machine/pose.js';
export { contactGap, solveSwing } from './machine/swing.js';
export { type DescribeOptions, describe } from './math/describe.js';
export { sampleEnv } from './math/env.js';
export { type Env, evaluate, type Value } from './math/evaluate.js';
export type { Expr, Name } from './math/expr.js';
export { type MathMLOptions, toMathML } from './math/mathml.js';
export { type Equation, equation, equationMathML, type Stage, type Unit } from './math/stage.js';
export { choice, type ChoiceParam, num, type NumberParam, type ParamSpec } from './params.js';
export { PRESETS, type PresetName } from './presets.js';
export type { ProfilePoint } from './rosette/profile.js';
export { displacement, radiusAt, type Rosette, WAVE_PARAMS, type Wave, type WaveKind } from './rosette/rosette.js';
export {
  dxfLoops,
  type Gray,
  grayOf,
  largestLoop,
  type OutlineOptions,
  otsu,
  rosetteFromDxf,
  rosetteFromImage,
  rosetteFromOutline,
  rosetteFromSvg,
  svgLoops,
  traceLoops,
} from './rosette/import/index.js';
export {
  flatFace,
  fromSheet,
  type Graver,
  graverAt,
  reachOf,
  type SheetBounds,
  sheetPeriod,
  sheetWindow,
  type Surface,
  toSheet,
  type Vec3,
} from './surface/surface.js';
export { type LegalSettings, legalSettings, type SettingIssue, type SettingPath } from './toolpath/legalSettings.js';
export { type Pump, SAMPLE_BUDGET, SAMPLES_PER_TURN, type Settings } from './toolpath/settings.js';
export { type CutExtent, cutExtent } from './toolpath/extent.js';
export { sheetRuns } from './toolpath/runs.js';
export { computeToolpaths, type PassPath, type Toolpaths } from './toolpath/toolpath.js';
