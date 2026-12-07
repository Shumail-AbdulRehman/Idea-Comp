# Spec 05 inventory

- `PageSkeleton` takes `page` and `label`. Keys are `events`, `setup`, `control`, `teams`, `judges`, `criteria`, `results`, `desk`, `jteams`, `brief`, `score` and `board`.
- Skeletons render one polite busy status after 200 ms. Shapes are decorative. Stage action bones use `--stage-3`.
- `LoadingPage` temporarily maps `scorecard → score`, `list → jteams` and `roster → teams`. Other keys map directly. The old `withShell` flag preserves a main landmark for old callers and draws no header.
- `.pr-page-content[data-from-skeleton]` provides the content fade for the PageState integration in spec 08.
