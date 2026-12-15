# TODO

## Toolpath settings are validated only by throwing mid-sample

`packages/rosee/src/toolpath/toolpath.ts` checks the sample count (a whole number in range, under
the sample budget), the surface, and engine and chuck combinations, but each check throws a plain
`Error` with an English message from inside the toolpath call. The lab and SVG export can only catch
the first failure as text; they can't grey out the control at fault or list every problem at once.
A public step that resolves and validates settings first, returning either resolved settings (with
units) or structured diagnostics naming the setting, would serve the lab, export, and the toolpath
call alike. A design change to the public API. (filed 2026-11-15 from automated review)

## Drop the trial-theme override once labkit's presentation clears it

`apps/lab/src/app.css` sets `.lk-lab--present .lk-trial__themed { background: transparent }`. labkit's
`presentation.less` clears the stage's background but not the `TrialTheme` wrapper inside it, which paints the
tile's raised surface (a 55% dark tint) over the page a bare embed sits on. Fixed in weasel `cee5031276`
(unreleased, after 2.1.0): once a release carries it, upgrade and drop the override. The smoke check `bareView` fails if the tint comes back.
(filed 2026-12-15)
