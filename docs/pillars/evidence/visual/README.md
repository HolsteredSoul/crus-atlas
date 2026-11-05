# Visual evidence — 5 November 2026

Owner: visual design/usability kickoff. See [the report](../../visual.md).

## Files

- `01`–`13`: unmodified production UI served locally, including `10b` after explicit Locate. PNGs are viewport captures except `12`, which is a full-page capture at 375 × 667. Corresponding YAML files contain accessibility snapshots.
- `14`–`17`: **non-production browser-only CSS sketches**. The stylesheet was injected into a disposable page; `src/` was never edited. `17` checks that desktop layout bounds stay unchanged, not a pixel-perfect rendering comparison.
- `measurements.json`: browser version, each viewport, actual document/client dimensions, DOM boxes, loaded font-face status, selected heading and active element. `errors.json`: page/console/request failures from the successful run.
- `explode-reflow-sketch.css`: proposed V01 mobile layout.
- `sketch-interaction-checks.json`: observed 1% keyboard step and 0% reassembly for each of the three modes. These are a small smoke check, not a geometry/layout test suite.
- `capture.cjs`: reproducible audit harness. Uses installed tools; adds no project dependency.
- `v01-*`: production implementation screenshots, toolbar crops, snapshots and `v01-verification.json`. These use the actual source CSS, with no injected style. `verify-v01.cjs` exercises all modes and keyboard/pointer/reassembly paths at seven viewport sizes.
- `batch2-inspector.cjs`, `batch2-draft-unstyled/`, `batch2-draft-styled/`: actual Batch 2 inspector markup/content before and after the scoped CSS. Drafts retain the expected metadata-mismatch notice while export is pending. `--final` is reserved for the PM export-complete checkpoint and requires the real model to load successfully; it writes separate final evidence.
- `batch2-final/`: completed loaded-model verification after the PM asset-ready signal. Twelve entry/viewport cases, overview/coverage/reference-focus captures, measurements, error records, 11 file fingerprints and a compact verification summary. The synchronized model has 94 meshes; no candidate addition was accepted.

## Reproduce

To verify the implemented V01 from `C:\DEV\Leg`, with no other process using **5174**, run:

```powershell
node docs/pillars/evidence/visual/verify-v01.cjs
```

The script starts its own Vite server, creates its own headed Chromium context, captures the app and closes only its own browser/server in `finally`. It writes disposable cache to ignored `output/pillars/visual/.vite-cache`. Chromium and bundled Playwright absolute paths are host-specific and recorded at the top of the script. Use a browser executable actually installed on another host; do not install or change application dependencies merely to run this audit.

`capture.cjs` records the earlier baseline/sketch procedure against application commit `09e7161` (HEAD at audit start `4b91cf2`). Running it against newer code would replace the saved baseline with that newer state; preserve the historical evidence and use a distinct output directory for any new baseline run. The production verification script uses separate `v01-*` names.

Captures used DPR 1 and Windows desktop scrollbars. “Narrow” means CSS viewport resizing, not touch/device emulation. After each fresh load the harness waits for the source badge and loading toast to settle. Historical Blender renders are linked in the report and were not recopied or modified.

No benchmark or medical-validation claim is associated with these screenshots.
