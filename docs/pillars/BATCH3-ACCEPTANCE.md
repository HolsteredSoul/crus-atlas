# Batch 3 — mobile learning flow and source feasibility

2026-11-05. This continuation follows the user's request to commit/push the prior
batch and continue the workflows. Batches 1/2 are published as `b25b445` plus
`313b366`; their successful deployment and direct live check are recorded in
[Batch 2 acceptance](BATCH2-ACCEPTANCE.md#publication).

The bounded batch passed integrated verification. PM coordinated four existing
chats with separate file ownership, reviewed code/evidence and directed fixes.

## Implementation scope

Engineering changes `src/main.ts`; Visual changes `src/style.css`. Search opens
the anatomy list before focusing its field. Narrow-screen selection opens the
reading view; visible header controls announce expanded state. Occluded controls
are inert, with only one overlay open. These remain nonmodal panels, with the
header available. Escape closes the open panel first without clearing the card.

Locate closes the narrow notes overlay and focuses the model. A compact **Back to
clinical notes** button restores the retained card and reading position. Desktop
notes remain visible. Search, reading entry and the return action have visible
focus treatments. The relevant help text explains Search and Escape precedence.
Education approved the labels and learner sequence before verification.

No catalogue, clinical claim, marker, source mesh, renderer, dependency or general
dock redesign is included. PM compared the frozen production files against the
published implementation commit; all match. All 94 entries, 25 markers and 20
clinical cards are retained.

## Source-detail decision

Anatomy reviewed only the pinned medial/lateral flexor-hallucis-brevis source heads
in isolated background Blender. The pair remains **withheld**: availability,
licensing and registration pass, but local soft-tissue compatibility and complete
attachment/tendon coverage are not established. PM inspected the serial sections
and the lateral head's FHL and lumbrical interfaces. The latter shows substantial
source-belly overlap; no numerical clearance threshold or clinical accuracy claim
was invented. Production anatomy and the existing unresolved registry are untouched.

Future work needs source-specific attachment/tendon annotations and anatomically
reviewed registered geometry or explicit adjudication of those interfaces. No
sculpting, shrinkwrapping, clipping or candidate substitution was accepted. See
[Anatomy report](anatomy.md), [audit](evidence/anatomy/batch3/fhb-audit.json),
[serial sections](evidence/anatomy/batch3/fhb-serial-sections.png),
[FHL interface](evidence/anatomy/batch3/fhb-lateral-fhl_tendon.png) and
[lumbrical interface](evidence/anatomy/batch3/fhb-lateral-foot_lumbricals.png).

## Verification

PM's final independent local Chromium run passed **14 cases** across
320/390/768/1440 px: visible Search/selection, foot and calf Locate/return,
nonzero reading-position retention including an intervening structure view,
Escape context retention, and focus recovery when responsive controls disappear.
No horizontal overflow or application page errors occurred. Desktop and narrow
screenshots were opened and inspected. The script fingerprints both production
files before/after execution and rejects changes during acceptance.

Two demonstrated edge cases were resolved before acceptance. A scrolled structure
view could overwrite saved clinical reading position while notes were hidden;
scroll is now captured only from visible notes and restored after showing them.
Chromium could clear focus before the breakpoint event; the handler now retains
the previous meaningful focus target and moves to a visible control when needed.

Engineering passed **37 applicable browser checks**, with one desktop-only
overlay-scroll case explicitly not applicable. Both breakpoint directions at
700/701 and 1000/1001 px are covered. All **11 project tests** passed, and the final
TypeScript/Vite production build passed with the existing Three.js chunk-size
warning. The data suite was not rerun for a later DOM-only focus change; its
imported source/data/model inputs were unchanged. See
[engineering results](evidence/engineering/batch3/final/results.json),
[test log](evidence/engineering/batch3/tests.txt),
[final build](evidence/engineering/batch3/build.txt) and
[verified fingerprints](evidence/engineering/batch3/final/fingerprints-verified.json).

Education independently passed **six foot/calf journeys, nine teaching/coverage
samples and seven breakpoint-focus transitions** on the final code. The case,
Clinical notes tab and 80 px reading position were retained. At tablet/desktop
widths, Escape in the always-visible native Search field clears its text while
retaining the case; at phone widths it closes the drawer and retains both. This
native distinction is documented, not misreported as identical behavior.
[Journey results](evidence/education/batch3/results.json) and
[resize results](evidence/education/batch3/resize-results.json).

Visual passed **eight pointer/keyboard journeys** on the frozen CSS and then
**eight targeted resize/focus checks** on final interaction code. The earlier
captures are explicitly labelled with their earlier main.ts hash. The targeted
run resolves that limit, confirms the CSS/return layout is unchanged, and records
no errors. [Visual summary](evidence/visual/batch3/verification-summary.json) and
[final targeted checks](evidence/visual/batch3/resize-final/results.json).

PM rehashed all seven Engineering inputs and both independently tested production
files; hashes match. Final `src/main.ts`:
`b074840dc1fa421aa3b6d7343fd01401eba3102cc6a8d69441a147a59c5aac44`;
`src/style.css`:
`a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d`.

Evidence: [PM browser cases](evidence/pm/batch3-browser.cjs),
[PM results](evidence/pm/batch3-browser.json),
[narrow Locate/return view](evidence/pm/batch3-locate-390.png),
[desktop view](evidence/pm/batch3-locate-1440.png).

Full screen-reader conformance, physical-device testing, independent anatomical
validation and representative-device performance remain outside this batch.

## Publication and handoff

Committed as `c1dd0e6` and pushed to `origin/master` under the user's continued
workflow authorization. Both build and deploy jobs in the
[Pages run](https://github.com/HolsteredSoul/crus-atlas/actions/runs/42047418072)
completed successfully. A fresh Chromium session on the public site verified
mobile Search → structure reading → clinical card → Locate → return, plus Escape
context retention. The live GLB checksum still matches the preserved model.
No application page errors were recorded. PM opened and inspected the resulting
[published screenshot](evidence/pm/published-batch3-locate.png); see
[live verification results](evidence/pm/published-batch3.json).

All four chats completed their bounded assignments and paused. No further
refinement, deployment or anatomy-candidate work is started by this handoff.
