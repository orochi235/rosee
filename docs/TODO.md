# TODO

## Toolpath settings are validated only by throwing mid-sample

`packages/rosee/src/toolpath/toolpath.ts` checks the sample count (a whole number in range, under
the sample budget), the surface, and engine and chuck combinations, but each check throws a plain
`Error` with an English message from inside the toolpath call. The lab and SVG export can only catch
the first failure as text; they can't grey out the control at fault or list every problem at once.
A public step that resolves and validates settings first, returning either resolved settings (with
units) or structured diagnostics naming the setting, would serve the lab, export, and the toolpath
call alike. A design change to the public API. (filed 2026-11-15 from automated review)

## Use labkit's hash links and bare view

weasel's labkit has `@weasel-js/labkit/link` and `bareOf` as of 2.1.0, which the lab now depends on.
- `packLink`/`unpackLink`/`useHashLink` keep a lab's state in the URL hash. They're versioned: a link
  from a newer version is refused with a report of what was dropped, and an older one goes through
  `migrate`. The codec is JSON or a binary one you supply. Writing the hash never creates undo steps.
- `bareOf` reads `?bare`, `?bare=still[=<ms>]` and `bg` (3, 4, 6 or 8 hex digits), beside labkit's
  `still` and `present`.

Old links with no version prefix read as version 0 and go through `migrate`, so existing shared links
can keep working. Drop this repo's own copy: `apps/lab/src/hash.ts` and `embed.ts`. Restoring from exported SVG metadata stays rosee's own. Closes when the
lab uses labkit's.

## Two smoke checks fail since the weasel 2.0 port

`npm run smoke` passes every preset but fails two of its twelve checks, on weasel 2.0.0 and 2.1.0 alike:
- `bareView`: `root is rgba(0, 0, 0, 0), color-scheme dark`. A bare view should paint its own background.
- `exportSvg`: on 2.1.0, `opening the export left the preset at basket` (on 2.0.0 it stopped earlier, at
  `no notice for a file with no settings`). Opening an exported SVG doesn't restore its preset.

(filed 2026-12-15 during the weasel 2.1 upgrade)
