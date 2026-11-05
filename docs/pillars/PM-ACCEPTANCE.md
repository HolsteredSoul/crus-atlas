# First coordinated batch — PM acceptance

2026-11-05. Reviewed on the shared checkout at HEAD `4b91cf2` with the described
uncommitted changes. This accepts the bounded software batch for user review,
not the entire improvement backlog or clinical/anatomical validation.

## Delivered

- Visual V01: existing mobile Explode controls reflow into two rows. All modes,
  slider, percentage and Reassemble remain accessible without horizontal page
  overflow at the reviewed narrow widths. The mobile dock is 24 px taller;
  existing short-screen scrolling and intermediate-width label clipping are
  separately recorded in the visual backlog.
- Engineering E1: tree rerenders restore the same logical button's keyboard focus;
  an intentionally removed control falls back to Search. Unrelated toolbar/canvas
  focus is preserved.
- Engineering E2: explicit Focus refreshes visibility indicators and admits a
  selected target into any existing isolation set, retaining the prior context.
  The cuboid-to-abductor-hallucis reproduction now shows both structures and the
  correct count, rather than describing an invisible selected target.

Production changes are confined to `src/style.css`, `src/main.ts` and
`src/viewer.ts`. No model, clinical text, dependency or hosting change is included.

## Evidence checked

The manager reviewed the actual source diff and the visual before/after captures,
read all four reports' findings and first-ticket specifications, and ran an
independent local Chromium session on port 5178. Its eight acceptance cases pass:
tree navigation, focus/visibility state, cross-selection isolation, and all three
Explode modes at 320/375/390/1366/1440 px. No browser exception was recorded.
The manager opened both resulting screenshots, rather than relying only on file
creation. They were taken after control interactions; a transient prior-action
toast can still appear.

- [PM executable acceptance](evidence/pm/acceptance.cjs)
- [PM results](evidence/pm/acceptance.json)
- [Narrow screenshot](evidence/pm/accepted-320.png)
- [Desktop screenshot](evidence/pm/accepted-1440.png)
- [Engineering regression results](evidence/engineering/repair-after-results.json):
  all 12 checks pass, including the education reproduction.
- [Post-change project tests](evidence/engineering/repair-npm-test.txt): 9 passed.
- [Post-change production build](evidence/engineering/repair-npm-build.txt):
  TypeScript and Vite pass; existing Three chunk-size warning remains.

Engineering's recorded SHA-256 fingerprints match the production files inspected
by PM. `git diff --check` passes. No extra full-suite run was needed after that
verification because the tested production files did not change again.

This is local Chromium evidence. Physical-device, broader accessibility,
representative-device performance, and independent clinical validation remain open.

## Next coordinated batch

Prioritize EDU-01's two sourced muscle explanations/references together with A1's
honest lumbrical coverage disclosure. Allocate catalogue, UI and export metadata
to exclusive owners before editing. Reconcile the reports' different metadata
synchronization proposals: a prose-only change should preserve binary geometry,
source IDs, registration and marker coordinates, and explicitly synchronize or
identify the editable snapshot. Do not silently refresh a registration checksum
without proving unchanged geometry and marker data.

The plantar-interossei group is the leading new-geometry candidate (A2), subject to
its remaining interface review and integration gates. Quadratus plantae remains a
candidate requiring localized overlap review. No rejected ligament construction
was revived. These are prioritized next assignments, not completed additions.

The four pillar audits are complete; this bounded implementation batch is ready
for user review. The manager retains coordination of further work.

The user subsequently authorized batch 2. Its completed teaching, coverage,
metadata synchronization and withheld geometry decision are recorded in
[Batch 2 acceptance](BATCH2-ACCEPTANCE.md); that note supersedes the next-assignment
status above without changing this first batch's historical results.
