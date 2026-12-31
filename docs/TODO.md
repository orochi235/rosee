# TODO

## The sidebar shows only the first thing wrong with the settings

`legalSettings` (`packages/rosee/src/toolpath/legalSettings.ts`) lists every setting out of range, each with its path
in `Settings`, but the lab still shows the one message `computeToolpaths` throws, above the sidebar. The panels could
mark each control at fault instead. (filed 2026-11-15 from automated review, narrowed 2026-12-31)

## Drop the trial-theme override once labkit's presentation clears it

`apps/lab/src/app.css` sets `.lk-lab--present .lk-trial__themed { background: transparent }`. labkit's
`presentation.less` clears the stage's background but not the `TrialTheme` wrapper inside it, which paints the
tile's raised surface (a 55% dark tint) over the page a bare embed sits on. Fixed in weasel `cee5031276`
(unreleased, after 2.1.0): once a release carries it, upgrade and drop the override. The smoke check `bareView` fails if the tint comes back.
(filed 2026-12-15)
