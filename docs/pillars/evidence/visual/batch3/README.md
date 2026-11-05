# Batch 3 visual flow evidence

`baseline/` contains 36 captures/states against committed main/CSS at `313b366`, served by a scoped Vite load hook reading snapshots under ignored `output/pillars/visual/batch3-baseline/`. Other application data/model files were unchanged. `final/` contains 45 captures/states against the accepted CSS freeze and the interaction hash in its `fingerprints.json`.

The `final/` label refers to **CSS verification**. Engineering made subsequent `main.ts` scroll/resize fixes; those are outside these exact captures. `verification-summary.json` records that `main.ts` changed after capture; it does not silently claim latest-code verification. The targeted final follow-up is separately recorded below. Whole-batch acceptance uses Engineering/PM's broader final results.

`flow.cjs` uses the installed Playwright and Chromium, private port 5174, independent context, real model readiness and actual pointer/Enter activation. It captures 320 × 740, 390 × 844, 768 × 1024 and 1440 × 900, checks direct Locate/return text and scroll retention, and closes its browser/server. The wider Engineering suite owns exhaustive tab/resize/scroll restoration testing.

To rerun on current production sources, preserving existing evidence first:

```powershell
node docs/pillars/evidence/visual/batch3/flow.cjs --final
```

Without `--final`, the script uses the existing committed snapshots. Its cache is ignored `output/pillars/visual/batch3-vite-cache`. No production data or model is rewritten. Re-running overwrites that phase's screenshots; preserve this pinned evidence or choose a fresh output directory for a later revision.

Screenshots and DOM snapshots are evidence of this desktop Chromium run at resized CSS viewports, not physical-touch, assistive-technology or clinical validation.

## Targeted final follow-up

`resize-final.cjs` and `resize-final/` record eight successful checks on final `main.ts` SHA-256 `b074840dc1fa421aa3b6d7343fd01401eba3102cc6a8d69441a147a59c5aac44`. The CSS remains frozen at `a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d`; both hashes are identical before and after the run.

Six checks cover visible focus through 700/701 and 1000/1001 px transitions and clinical-note activation. Two check canvas focus and the unchanged return-control rectangle at 320 × 740 and 768 × 1024 against the earlier full visual capture. All eight screenshots were inspected. `resize-final/results.json` records no browser errors or horizontal overflow, visible 2 px outlines, and zero return-control geometry differences. This follow-up does not repeat the full journey matrix or Engineering's broader scroll-restoration suite.
