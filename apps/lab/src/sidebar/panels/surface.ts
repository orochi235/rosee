import { f, resolveConfigSchema } from '@weasel-js/labkit';
import type { Surface } from 'rosee';
import { DEFAULT_SURFACES, SURFACE_KINDS } from '../../state/defaults';
import { settingsPanel } from './panel';

const curved = (c: Record<string, unknown>) => c.kind !== 'flat';

export const surfacePanel = settingsPanel({
  title: 'Surface',
  schema: resolveConfigSchema(
    f.schema({
      kind: f
        .enum<string>('flat', SURFACE_KINDS)
        .label('Surface')
        .describe('A flat face, a barrel cut round its side, or a dome cut with the graver kept square to it.')
        ,
      radius: f.number(10).range(1, 100).step(0.5).label('Radius').suffix('mm').showIf(curved),
      length: f
        .number(24)
        .range(1, 200)
        .step(0.5)
        .label('Length')
        .suffix('mm')
        .showIf((c) => c.kind === 'cylinder'),
      rim: f
        .number(20)
        .range(1, 100)
        .step(0.5)
        .label('Rim radius')
        .suffix('mm')
        .describe('How far from the axis the dome is cut out to; at most its radius, a hemisphere.')
        .showIf((c) => c.kind === 'dome'),
    }),
  ),
  read: (s) => {
    const sf = s.surface;
    return {
      kind: sf.kind,
      radius: sf.kind === 'flat' ? DEFAULT_SURFACES.cylinder.radius : sf.radius,
      length: sf.kind === 'cylinder' ? sf.length : DEFAULT_SURFACES.cylinder.length,
      rim: sf.kind === 'dome' ? sf.rim : DEFAULT_SURFACES.dome.rim,
    };
  },
  write: (s, c) => {
    const kind = c.kind as Surface['kind'];
    const from = s.surface.kind;
    let surface: Surface;
    if (kind === 'flat') surface = DEFAULT_SURFACES.flat;
    else if (from === 'flat') surface = DEFAULT_SURFACES[kind];
    else if (kind === 'cylinder') surface = { kind, radius: c.radius as number, length: c.length as number };
    else surface = { kind, radius: c.radius as number, rim: Math.min(c.rim as number, c.radius as number) };
    return { ...s, surface };
  },
});
