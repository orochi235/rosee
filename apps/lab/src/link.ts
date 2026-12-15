import { hashLink, type LinkSpec, packLink, unpackLink } from '@weasel-js/labkit/link';
import { restore } from './restore';
import { DEFAULT_STATE, type LabState } from './state';

/** How the lab writes its state into a link. Version 0 is a link from before links were versioned: the
 *  same JSON, which `restore` brings up to date as it does any hand-edited hash. */
export const LINK: LinkSpec<LabState> = {
  version: 1,
  migrate: (value) => value,
  clean: (value) => restore(value),
};

/** A link from before labkit's, `#s=<base64url>`, the way an exported SVG's metadata also carries it. */
const OLD_LINK = /#s=([A-Za-z0-9_-]+)/;
/** A link as labkit writes it, `#<version>.<base64url>`. */
const NEW_LINK = /#(\d+\.[A-Za-z0-9_-]+)/;

/** Rewrites an old `#s=` hash in place as the version-0 link it is, so labkit reads it. Writing with
 *  `replaceState` fires no `hashchange`, so the listener's own rewrite does not loop. */
function upgradeOldHash(): void {
  const m = location.hash.match(new RegExp(`^${OLD_LINK.source}$`));
  if (m) history.replaceState(null, '', `#${m[1]}`);
}

if (typeof window !== 'undefined') {
  upgradeOldHash();
  // Added at import, before the lab mounts, so it runs ahead of useHashLink's own listener.
  window.addEventListener('hashchange', upgradeOldHash);
}

export function initialState(): LabState {
  const read = hashLink(LINK);
  return read?.ok ? read.value : DEFAULT_STATE;
}

/** A link that opens the lab in this state. */
export function shareLink(s: LabState): string {
  return `${location.href.split('#')[0]}#${packLink(s, LINK)}`;
}

/** The state of the first lab link anywhere in `text`, such as the one an exported SVG stores in its
 *  metadata, old or new, or null when there is none or it is unreadable. */
export function stateInText(text: string): LabState | null {
  const token = text.match(NEW_LINK)?.[1] ?? text.match(OLD_LINK)?.[1];
  if (!token) return null;
  const read = unpackLink(token, LINK);
  return read?.ok ? read.value : null;
}

/** Drops the hash and starts over from the default state. */
export function resetToDefault(): void {
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
}
