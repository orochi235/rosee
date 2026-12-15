import type { Toolpaths } from 'rosee';
import { createContext, type Dispatch, type ReactNode, type SetStateAction, useContext, useEffect, useState } from 'react';
import { type LinkRead, useHashLink } from '@weasel-js/labkit/link';
import { initialState, LINK, stateInText } from './link';
import type { LabState } from './state';
import { useToolpaths } from './useToolpaths';

export interface LabStateValue {
  state: LabState;
  setState: Dispatch<SetStateAction<LabState>>;
  toolpaths: Toolpaths | null;
  /** Why the settings cut nothing, or ''. */
  error: string;
  /** What went wrong opening a file, or ''. */
  notice: string;
  setNotice(notice: string): void;
  /** Open the settings an SVG exported from the lab carries. */
  open(file: File): Promise<void>;
}

const Context = createContext<LabStateValue | null>(null);

/** The setup every trial shows, shared above the lab: read from the URL hash,
 *  and unless `embedded`, written back to it, followed when it changes, and
 *  replaced by an SVG dropped anywhere on the page. */
export function LabStateProvider({ embedded, children }: { embedded: boolean; children: ReactNode }) {
  const [state, setState] = useState<LabState>(initialState);
  const [notice, setNotice] = useState('');
  const { toolpaths, error } = useToolpaths(state.settings);

  const open = async (file: File) => {
    const next = stateInText(await file.text());
    if (next) setState(next);
    setNotice(next ? '' : `${file.name} has no rosee settings in it. Only SVGs exported from this lab do.`);
  };

  useEffect(() => {
    if (embedded) return;
    const over = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      const file = e.dataTransfer?.files[0];
      if (!file) return;
      e.preventDefault();
      void open(file);
    };
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
    };
  }, [embedded]);

  return (
    <Context.Provider value={{ state, setState, toolpaths, error, notice, setNotice, open }}>
      {!embedded && <HashLink state={state} setState={setState} setNotice={setNotice} />}
      {children}
    </Context.Provider>
  );
}

/** What the lab says about a link it could not take whole. */
function linkNotice(read: LinkRead<LabState>): string {
  if (read.ok) return `This link's ${read.dropped.join(', ')} could not be opened, so the lab left them as they were.`;
  if (read.fault === 'newer') return 'This link was made by a newer version of the lab, so it cannot be opened here.';
  return 'This link has no rosee settings this lab can read.';
}

/** Keeps the URL hash a link to the lab's state, and follows a link pasted into it. */
function HashLink({
  state,
  setState,
  setNotice,
}: {
  state: LabState;
  setState: Dispatch<SetStateAction<LabState>>;
  setNotice(notice: string): void;
}) {
  useHashLink(state, setState, LINK, { onReport: (read) => setNotice(linkNotice(read)) });
  return null;
}

export function useLabState(): LabStateValue {
  const value = useContext(Context);
  if (!value) throw new Error('useLabState() must be called inside <LabStateProvider>');
  return value;
}
