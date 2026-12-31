import { TAU } from '../angle.js';

/** The machine cutting the work. A rose engine turns the work with the
 *  rosette on one spindle. A straight-line engine keeps the work from
 *  turning: a carriage on the rocking frame slides it `stroke` mm along the
 *  frame for every turn of the rosette, which is geared to the carriage. */
export type Engine = { kind: 'rose' } | { kind: 'straight'; stroke: number };

export const roseEngine: Engine = { kind: 'rose' };

/** Whether the engine turns the work on its spindle, so it can hold it in a
 *  chuck and cut a curved surface. A straight-line engine's carriage holds a
 *  flat plate and nothing else. */
export const turnsWork = (e: Engine): boolean => e.kind === 'rose';

/** The straight-line engine's carriage at rosette angle `angle` radians: the
 *  work's travel along the frame's y axis, mm, centered on the stroke so the
 *  turn's middle is at 0. */
export const carriageAt = (stroke: number, angle: number): number => stroke * (angle / TAU - 0.5);
