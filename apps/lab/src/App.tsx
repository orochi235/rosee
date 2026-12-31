import { bareOf, Lab, type LabContribution, type TrialContribution, TrialTransport, useTrialClock } from '@weasel-js/labkit';
import { useLayoutEffect } from 'react';
import { cutClock, FIGURE_PACE, followCut, LAB_PACE, speedLabel } from './cut/cut';
import { CutReadout } from './cut/CutReadout';
import { ErrorBoundary } from './ErrorBoundary';
import { initialState, resetToDefault } from './state/link';
import { makeInstruments, TILES } from './instruments';
import { LabStateProvider, useLabState } from './state/labState';
import { Sidebar } from './sidebar/Sidebar';

/** `?bare` presents the cut replaying, with the machine beside it once the frame is wide; `?bare=still`
 *  presents the finished cut alone, for a capture (a time after it, `still=<ms>`, is not read: the
 *  still figure is always the whole cut); `&bg=<hex>` paints a backdrop under either. */
const EMBED = bareOf(location.search);
// A custom property is the one thing set inline; app.css paints the root with it.
if (EMBED?.bg) document.documentElement.style.setProperty('--rs-ground', EMBED.bg);

const PACE = EMBED ? FIGURE_PACE : LAB_PACE;
const CLOCK = cutClock(initialState().settings, PACE);
const INSTRUMENTS = makeInstruments(Boolean(EMBED?.still));
/** How the transport reads a speed: as the spindle's. */
const FORMAT_SPEED = speedLabel(PACE);

const SIDEBAR: LabContribution[] = [{ id: 'setup', region: 'sidebar', render: () => <Sidebar /> }];
const STATUS: TrialContribution[] = [{ id: 'cut', region: 'status', render: () => <CutReadout /> }];
/** A trial holds nothing a snapshot could keep: the setup is the lab's, in the URL hash. */
const SUPPRESS = ['snapshot'];

/** Keeps the lab's clock on the loaded cut: as long as it takes at the lab's
 *  pace, and shown finished whenever a new one loads. */
function FollowCut() {
  const clock = useTrialClock();
  const { toolpaths } = useLabState();
  useLayoutEffect(() => {
    if (clock && toolpaths) followCut(clock, toolpaths.passes.length, PACE);
  }, [clock, toolpaths]);
  return null;
}

export function App() {
  return (
    <ErrorBoundary onReset={resetToDefault}>
      <LabStateProvider embedded={EMBED !== null}>
        {EMBED ? (
          <Lab
            present
            instruments={INSTRUMENTS}
            seed={{ instrument: 'cut' }}
            clock={CLOCK}
            transport={false}
            title="rosee"
            mode="dark"
          >
            <FollowCut />
          </Lab>
        ) : (
          <Lab
            instruments={INSTRUMENTS}
            opening={TILES}
            clock={CLOCK}
            title="rosee"
            documentTitle="rosee — rose and straight-line engine lab"
            mode="dark"
            labChrome={SIDEBAR}
            chrome={STATUS}
            suppress={SUPPRESS}
            footer={<TrialTransport formatRate={FORMAT_SPEED} />}
          >
            <FollowCut />
          </Lab>
        )}
      </LabStateProvider>
    </ErrorBoundary>
  );
}
