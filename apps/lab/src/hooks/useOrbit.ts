import { DEFAULT_ORBIT, type Orbit } from 'rosee/gl';
import { usePointerView } from './usePointerView';

/** Degrees the camera turns for each CSS pixel dragged. */
const TURN = 0.4;

/** A camera turning round the part: drag to turn it, wheel to zoom, 0 to
 *  reset, as the flat views pan and zoom. */
export function useOrbit() {
  const { view: orbit, handlers } = usePointerView<Orbit>({
    home: DEFAULT_ORBIT,
    drag: (now, from, dx, dy) => ({ ...now, yaw: from.yaw - dx * TURN, pitch: Math.min(89, Math.max(-89, from.pitch + dy * TURN)) }),
    wheel: (_, factor) => (now) => ({ ...now, zoom: Math.min(40, Math.max(0.3, now.zoom * factor)) }),
  });
  return { orbit, handlers };
}
