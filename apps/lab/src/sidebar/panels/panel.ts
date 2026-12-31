import { f, type ResolvedConfig } from '@weasel-js/labkit';
import { legalSettings, type ParamSpec, type Settings } from 'rosee';

/** One sidebar section: a labkit schema over a flat config, and the two
 *  mappings between that config and the lab state. */
export interface Panel<T> {
  title: string;
  schema: ResolvedConfig;
  read(from: T): Record<string, unknown>;
  write(to: T, config: Record<string, unknown>): T;
}

/** A panel over the machine's settings. Every edit comes out legal: whatever
 *  the machine it leaves cannot have fitted is taken off or set back. */
export const settingsPanel = (panel: Panel<Settings>): Panel<Settings> => ({
  ...panel,
  write: (s, c) => legalSettings(panel.write(s, c)).settings,
});

export const num = (s: ParamSpec & { type: 'number' }) => {
  const node = f.number(s.default).range(s.min, s.max).step(s.step).label(s.label);
  return s.suffix ? node.suffix(s.suffix) : node;
};
