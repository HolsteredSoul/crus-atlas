# CRUS visual design and usability — kickoff audit

**Date:** 5 November 2026, Australia/Perth. **Status:** Batches 1/2 complete and published; Batch 3 visual work complete, including eight targeted resize/focus checks on final Engineering revision `b074840d`. CSS remains frozen. Whole-batch acceptance belongs to Engineering/PM. **Owner:** visual pillar. **Kickoff baseline:** `4b91cf2` / application `09e7161`. **Batch 3 baseline:** status `313b366` / application `b25b445`. Shared planning/status changes belong to the manager. Batch 3 CSS edits are uncommitted.

The strongest next step is to give the existing anatomy more usable space and make narrow-screen controls readable. The app already has a coherent dark surface system, restrained mint selection treatment, readable detail prose and useful source/schematic disclosures. A wholesale rebrand or new rendering stack is unnecessary. The first change is a small CSS repair to the narrow Explode toolbar; the manager reviewed the browser sketch and authorized only that slice. Its implementation results follow the original audit and ticket specification below.

## Evidence and method

Read the required project, memory, rejection, model-contract and improvement-plan context, then inspected [src/style.css](../../src/style.css), [src/main.ts](../../src/main.ts), [src/viewer.ts](../../src/viewer.ts), [src/tissue-palette.json](../../src/tissue-palette.json), and relevant model/layer presentation. Ran a private local Vite server on **127.0.0.1:5174** and a dedicated headed Chromium browser. Initial temporary cache was removed; current harnesses use ignored `output/pillars/visual/.vite-cache` per the manager's [browser workflow](BROWSER-WORKFLOW.md). No other chat's browser, server or Blender session was used.

Browser: **Chromium 153.0.8010.12**, bundled Playwright **1.62.1**, device scale factor 1, Windows desktop rendering. Narrow views are resized desktop-browser viewports, not physical mobile-device tests. Loaded DM Sans and Manrope font faces are recorded in [measurements.json](evidence/visual/measurements.json). All sizes below are CSS pixels. The viewport matrix was 1440 × 900, 1366 × 768, 390 × 844, 375 × 667 and 320 × 740.

The [capture script](evidence/visual/capture.cjs) saves actual screenshots, accessibility snapshots and DOM measurements. Baseline captures use the unmodified app; files marked **SKETCH** inject only [this experimental CSS](evidence/visual/explode-reflow-sketch.css) into the audit browser. They are not shipped UI. [Evidence index and reproduction notes](evidence/visual/README.md).

### Baseline views

![Desktop baseline, 1440 by 900](evidence/visual/01-desktop-default-1440x900.png)

![Narrow baseline, 390 by 844](evidence/visual/07-narrow-default-390x844.png)

Additional useful captures: [shorter desktop](evidence/visual/06-desktop-default-1366x768.png), [selected tibia](evidence/visual/02-desktop-tibia-1440x900.png), [Sole preset](evidence/visual/04-desktop-sole-1440x900.png), [desktop clinical view](evidence/visual/05-desktop-clinical-1440x900.png), [mobile detail panel](evidence/visual/09-narrow-detail-390x844.png), [mobile clinical panel](evidence/visual/10-narrow-clinical-390x844.png), [after Locate](evidence/visual/10b-narrow-after-locate-390x844.png), [short mobile full page](evidence/visual/12-narrow-full-page-375x667.png), and [320-pixel overflow](evidence/visual/13-narrow-default-320x740.png).

### Findings: observations versus interpretation

| Finding | Current evidence | Classification / implication |
| --- | --- | --- |
| Narrow Explode row exceeds its available width | At 320 × 740 the document scroll width is 330 and client width is 305; the Explode row has 318 px of content in 281 px. The Reassemble control spills past the right edge. At 390 px the native select visibly truncates “Compartment”. `style.css:7,13`; `main.ts:39`. | **Reproduced layout defect.** Reflow the row; do not mask overflow or shorten the mode names. |
| Clinical Locate leaves the model behind the mobile panel | At 390 px the detail panel is 320 px wide, leaving only 70 px of canvas exposed. Activating a condition opens it; clicking Locate changes the camera but leaves the panel open. Baseline `main.ts:96–98,125`; `style.css:12–13`. | **Reproduced usability defect.** The named action does not reveal its visual result. Full panel redesign is not needed for the first correction. |
| The persistent dock competes with the specimen | Dock = 290 px in default desktop views. At 1366 × 768, workspace = 696 px, canvas = 406 px: the dock takes **41.7%** of workspace height. Even so, the 20-chip area has only 91 px visible for 126 px of content. | **Observed allocation; design judgment about priority.** Continuous view, explode, filters and all conditions are too prominent for a default anatomy task. No user-study claim is made. |
| Short screens require page scrolling as well as internal scrolling | At 375 × 667, document height is 710 px because mobile workspace has `min-height:650px` under a 60 px header. Desktop tree/details and clinical chips have their own scroll containers. | **Observed constraint, not inherently a WCAG violation.** Vertical scrolling is acceptable; the nested workspace model deserves simplification, not a blanket `overflow:hidden` fix. |
| Several controls are tiny despite readable body copy | Presets are 10 px on desktop and 9 px on narrow screens; region filters are 10 px; hints fall to 8 px. Detail prose is already 14 px. Many icon controls are around 31 px; the clear-selection icon is 22 px. `style.css:3,6–8,13–14,22`. | **Readability/ergonomic preference, with accessibility checks needed.** No universal minimum font-size rule is claimed; a target below 24 px is not automatically a WCAG failure because spacing/equivalent-control exceptions exist. |
| Search has weak focus differentiation | `/` focuses `#search`, but its computed outline remains `none`; `.search-box input{outline:none}` overrides the general focus rule. The box's border does not change. The input caret may remain visible. | **Observed inconsistency, not a formal conformance verdict.** A clear container focus ring would make keyboard location more obvious. Other button/canvas focus rules already exist. |
| The HUD competes with anatomy in some camera states | The default toes overlap the interaction hint at 1366 × 768. The mobile model intersects the view caption. The clinical close-up extends beneath title/footer overlays. Labels are projected from a mesh position, offset right, and not clamped against panel/toolbar bounds. The S/M/A graphic has fixed CSS positions in both default and Sole screenshots. `style.css:6,13`; `viewer.ts:81–91,140–147`; `main.ts:32`. | **Observed collisions/static graphic; label-edge failures remain a code-based risk.** Treat a fixed coordinate key as a key, or make an orientation widget reflect the camera. Do not imply the current static graphic tracks orbit. |
| Detail hierarchy spends scarce space on persistent secondary tools | In the tibia capture the 14 px description and provenance are legible; Focus touches the bottom of the provenance box, while Function is below the visible portion. Section plane and disclaimer remain pinned on every detail state. | **Observed layout; preference about hierarchy.** Retain uncertainty and education status, but let a learner reach meaning and model actions sooner. Do not rewrite anatomy copy in this pillar. |
| Tissue colours are a strength that needs controlled validation | Default and Sole views visibly distinguish pale bone, red muscle, ochre tendon regions and blue surfaces. Selected tibia adds a bright mint outline/emissive treatment. Palette is shared by metadata/UI, while source vertex colours are retained in `model.ts:6–9`. Guides already have separate presentation and hollow swatches. | **Visual observation only.** This audit does not validate tissue identity, registration or anatomy. Do not solve visibility by recolouring the JSON alone or making illustrative guides look anatomical. |

The historical [Blender sheath Sole render](../reviews/images/blender-sheaths-sole.png) and [fascia section render](../reviews/images/blender-fascia-280-section.png) were inspected as reference images, not current live Blender verification. They show why surface detail and source boundaries must survive presentation work. No medical or anatomical claim is added by this visual audit; card text visible in screenshots is existing app content and is not revalidated here.

## Proposed visual direction

Keep the current identity: deep slate surfaces, warm/cool tissue differentiation, DM Sans prose, Manrope headings and mint for interaction. Make the model the largest quiet region. The direction is an **anatomy workbench with progressive controls**: select and inspect first; expose clinical exploration and section/explode tools when requested.

- Keep primary content around 14–15 px and ordinary control labels at least 12 px where practical. Use 11 px for secondary metadata, not essential actions. These are proposed design targets, not WCAG font-size requirements.
- Use a small spacing rhythm (4/8/12/16/24 px), with a visible gap between provenance and actions. Apply it to changed components only; no unrelated CSS rewrite.
- Preserve the source badge, clinical schematic notices, interpreted/disputed labels and stable IDs. Compact secondary information with an explicit disclosure when necessary; never silently remove it.
- Show selection with shape/outline, text and state as well as colour. Preserve educational tissue colours until a controlled cross-pillar review supports a change.
- Keep all eight presets, including Sole. Use labelled access to off-screen choices rather than forcing every control into one line. On small screens, “Locate” should expose the model and provide an obvious route back to the active notes.
- Judge improvement with repeatable named views, not decorative screenshots alone. A calmer dock is a proposal for user review, not evidence of increased learning performance.

## Prioritized backlog

Effort: **S** = a localized component/style change; **M** = coordinated layout/interaction work across a few components; **L** = broader redesign. Estimates are relative, not delivery commitments. V01 was subsequently authorized by the manager and implemented. V02–V07 remain proposals; this report does not authorize their implementation.

### V01 — P1 / S: Reflow narrow Explode controls — IMPLEMENTED FIRST

**Problem/evidence:** clipped selected mode and page-level horizontal overflow, reproduced at 390 and 320 px. **Scope:** two-row CSS grid within the existing `.explode-controls` at the existing ≤700 px breakpoint; keep markup, mode names, handlers and geometry unchanged. **Files:** `src/style.css` only. **Dependencies:** manager allocation of this shared file; no package or schema change. **Acceptance/verification:** detailed below; compare named baseline/sketch views and exercise all modes, keyboard slider adjustment and Reassemble.

### V02 — P1 / S: Make Locate reveal its result on narrow screens

**Problem/evidence:** [after-Locate screenshot](evidence/visual/10b-narrow-after-locate-390x844.png) still shows the 320 px drawer over the model. **Scope:** after an explicit Locate action below the detail-panel breakpoint, close the detail overlay, focus the canvas, retain the active card/overlay and expose a clear return-to-notes control. Keep initial card activation behaviour until education review decides otherwise. **Files:** `src/main.ts` Locate/panel handlers and header state; small `src/style.css` treatment if needed. **Dependencies:** engineering owns focus restoration and `aria-expanded`/panel semantics; education reviews the return label. **Acceptance:** at 390 × 844 and 768 × 1024, Locate exposes the complete canvas; reopening details preserves the same condition and scroll context; keyboard focus is visible and predictable. At 1440 × 900, the side inspector stays open. **Verification:** keyboard and pointer paths for a foot and a calf card; screenshot before/after; test clear/reset and return to notes. This does not change marker registration.

### V03 — P2 / M: Reduce the always-open dock and improve condition discovery

**Problem/evidence:** 290 px persistent dock, 20 conditions in nested scroll, and only 406 px canvas at 1366 × 768. **Scope:** keep presets accessible; make Explode and Clinical explorer explicit disclosures with state summaries. The Clinical summary should name the active condition and offer Clear even when collapsed. Keep region filters and all 20 topics reachable. **Files:** dock markup/state in `src/main.ts`; `src/style.css`. **Dependencies:** education decides condition grouping/discovery labels; engineering reviews disclosure state and keyboard behaviour. **Acceptance:** default dock ≤200 px and canvas ≥496 px at 1366 × 768; all conditions reachable within two deliberate disclosure/filter actions plus scrolling; no loss of selected condition when a region filter excludes its chip. At 390 × 844 and 375 × 667, no page-level horizontal scroll, and the active state remains identifiable. **Verification:** before/after bounds; open/collapse each tool; filter, select, clear, reset, resize; keyboard access to the last condition and Sole. Vertical page scrolling remains allowed when needed.

### V04 — P2 / S–M: Improve essential-control typography and focus visibility

**Problem/evidence:** 8–10 px secondary/control text and search's missing ring, despite good 14 px prose. **Scope:** raise essential control labels toward 12 px, introduce a clear `.search-box:focus-within` treatment, and inspect small adjacent targets without inflating every component indiscriminately. Preserve the existing font families. **Files:** `src/style.css`; `src/main.ts` only for missing visible labels if engineering confirms them. **Dependencies:** coordinate with V03's space budget; engineering owns formal accessibility review. **Acceptance:** search has a persistent visible outline while typing; filter, preset and tool labels are legible without truncation at 1440 × 900 and 390 × 844; ordinary text meets 4.5:1 against its actual surface; actionable targets meet 24 × 24 CSS px or a documented applicable exception. A 40–44 px touch target is a preference where space permits, not an AA claim. **Verification:** keyboard Tab and `/`; contrast calculation for changed tokens; target/spacing measurements; 200% text/zoom review with V01 retained.

### V05 — P2 / M: Reserve space for the camera HUD and clarify orientation

**Problem/evidence:** model/caption and toes/hint collisions; static S/M/A graphic; potential right-edge label clipping inferred from code. **Scope:** define safe HUD margins for default/preset framing, keep selected labels inside the visible canvas or move them to a compact edge callout, and replace the pseudo-orientation graphic with a plainly labelled fixed coordinate key unless a true camera-driven widget is separately justified. **Files:** `src/viewer.ts` preset/focus/label presentation; `src/style.css` viewport overlays; `src/main.ts` key label. **Dependencies:** anatomy approves orientation wording; engineering checks resize/focus math and reduced motion; V03 determines canvas bounds first. **Acceptance:** default, Foot and Sole at 1440 × 900, 1366 × 768 and 390 × 844 keep the inspected region clear of title/tool/footer overlays; long names remain readable; focus preserves viewing direction; below-foot orbit and Sole still work. **Verification:** screenshot matrix plus a long-label selection, orbit and resize; validate fixed-key wording versus actual camera widget semantics. No geometry smoothing, source transforms or registration changes.

### V06 — P2 / M: Rebalance the detail inspector around the current task

**Problem/evidence:** Function below the initial tibia detail area; provenance/actions touch; clipping controls occupy a permanent footer during unrelated reading. **Scope:** add separation around provenance/actions, place the useful structure summary/function earlier with education's agreement, and make Section plane an explicit tool disclosure. Keep source identity and any uncertainty visible near the title; retain education/schematic status and reachable references. **Files:** `src/main.ts` detail template and clip panel; `src/style.css`. **Dependencies:** education owns copy and content ordering; engineering owns disclosure semantics; anatomy signs off on uncertainty visibility. **Acceptance:** at 1440 × 900 the selected structure's identity, uncertainty, description, function and primary model actions are reachable in a coherent sequence; at 390 × 844 the first screen has title, status and primary action without an always-expanded clipping panel. Source links and all content remain reachable. **Verification:** compare a short bone entry, long muscle entry, interpreted dATTL and schematic guide; verify clipping still enables, adjusts and resets.

### V07 — P3 / M: Validate tissue and selection contrast with a controlled view set

**Problem/evidence:** subtle small structures, similar blue surfaces and strong mint selection need systematic comparison; no specific anatomical miscolouring is established. **Scope:** define a small acceptance board using source anatomy views and app screenshots, then adjust lighting/selection presentation only where comparisons show a problem. Expand the legend only for visible tissue categories actually supported by the catalogue. **Files:** `src/viewer.ts`, `src/model.ts`, legend in `src/main.ts`; `src/tissue-palette.json` and export pipeline only if jointly approved. **Dependencies:** anatomy provides accepted source views and boundary review; engineering checks renderer cost; education checks legend terminology. **Acceptance:** neutral and selected anterior/lateral/Sole views retain tissue boundaries; selection is clear without obscuring source surface differentiation; schematic guides remain visibly distinct; atlas attribution and colours across app/legend/export stay consistent. **Verification:** matched camera/lighting comparisons, grayscale/colour-vision review as aids, and source-boundary checks. Do not claim clinical validation or fix uncertainty with invented detail.

## V01 implementation-ready specification

**User outcome:** a learner can read the full Explode mode and use the slider and Reassemble without horizontal page scrolling on a narrow screen.

**Reproduce:** open the current app at 320 × 740 and 390 × 844, default mode Compartment. At 320, inspect `.explode-controls` and the document's horizontal scrollbar; at 390, read the selected text. The existing mobile rule sets the select to 110 px while all five controls share a non-wrapping flex row. The desktop flex rule and minimum slider width exacerbate the constrained row.

**Proposed patch boundary:** update the existing ≤700 px `.explode-controls` rules in `src/style.css`; do not append another competing breakpoint. Use the existing DOM order and the browser-only [CSS sketch](evidence/visual/explode-reflow-sketch.css) as the reviewed starting point:

1. Three columns: `max-content minmax(0,1fr) max-content`.
2. First row: Explode label, full-width select, Reassemble. Second row: slider spanning the first two columns, percentage on the right.
3. Rows 32 px and 24 px, 6 px row gap, 10 px column gap, 7 px block padding. Remove the mobile select's fixed 110 px width; allow its grid track to shrink with `min-width:0`.
4. Keep native select/slider semantics and existing accessible names. No renamed modes, abbreviations, new libraries, component abstraction or page-wide overflow suppression.

**Measured sketch result:** at 320 × 740, document scroll/client width changes from **330/305** to **320/320**; Explode content fits **296/296**. “Compartment” and “Hierarchical” are readable. At 390 × 844 the full mode name also fits. Dock height rises from **237 to 261 px**; canvas height drops by 24 px. At 1366 × 768 the layout measurements remain **406 px canvas / 290 px dock** because the sketch is limited to narrow widths. The 24 px tradeoff is explicit; V03 separately recovers space by reducing persistent controls.

![Browser-only proposed narrow toolbar, 320 by 740](evidence/visual/14-SKETCH-explode-reflow-320x740.png)

**Acceptance checklist for production implementation:**

- At **320 × 740, 375 × 667, 390 × 844 and 700 × 900**, document `scrollWidth <= clientWidth + 1`; no row child extends beyond the dock. Vertical scrolling at 375 × 667 is permitted and should not be hidden.
- All three names—Compartment, Hierarchical, Inventory—are readable in the closed select. Reassemble and percentage are visible without horizontal scrolling. The narrow toolbar is at most 80 px high under the current font settings.
- At 320 × 740 and 390 × 844, select each mode, focus the slider, press Home then ArrowRight, and observe **1%**; activate Reassemble and observe **0%** plus the assembled model. Repeat one nonzero value with pointer input.
- At **701 × 900, 1366 × 768 and 1440 × 900**, the existing desktop arrangement remains unchanged. No preset/condition keyboard path or source/schematic disclosure disappears.
- Run the existing tests and build after the actual source edit. Review screenshots at the named sizes; do not add tests that only assert this CSS's literal implementation.

**Checked on the sketch:** 320 and 390 px appearance, 1366 px layout bounds, and all three modes with keyboard stepping/Reassemble (see [interaction results](evidence/visual/sketch-interaction-checks.json)). Subsequent production checks are recorded below. Physical touch behaviour and broader zoom checks remain untested. Rollback is the isolated mobile CSS change. No model, metadata or licence migration is involved.

## V01 implementation and verification

On the manager's explicit follow-up assignment, changed only the existing mobile Explode rules in **`src/style.css:13`**. The ≤700 px toolbar now uses the two-row grid described above. The select uses the available middle-column width; the second row contains the slider and percentage. Existing desktop rules, DOM/events, mode labels, palette and model files were not edited by this pillar. The Git diff is one replacement in the existing minified media-query line; no duplicate breakpoint or unrelated styling was introduced.

[verify-v01.cjs](evidence/visual/verify-v01.cjs) runs the actual edited app with **no injected CSS**. [v01-verification.json](evidence/visual/v01-verification.json) records the results and errors. All seven viewports passed document-width checks, all three modes passed keyboard Home → ArrowRight → **1%** and Reassemble → **0%**, and pointer input set a nonzero amount (55–56%) before reassembly. Captured screenshots were opened and visually inspected, including actual exploded/reassembled views and each narrow mode label.

| Production viewport | Document scroll/client width | Explode layout / height | Canvas / dock height | Result |
| --- | --- | --- | --- | --- |
| 320 × 740 | 320 / 320 | Grid / 77 px | 419 / 261 px | No page-level horizontal overflow; all mode names fit |
| 375 × 667 | 360 / 360 | Grid / 77 px | 389 / 261 px | Horizontal fit; existing 710 px document height and vertical scrollbar remain |
| 390 × 844 | 390 / 390 | Grid / 77 px | 523 / 261 px | Horizontal fit; all mode names fit |
| 700 × 900 | 700 / 700 | Grid / 77 px | 579 / 261 px | Last narrow breakpoint fits |
| 701 × 900 | 701 / 701 | Flex / 62 px | 541 / 287 px | Existing wider arrangement resumes |
| 1366 × 768 | 1366 / 1366 | Flex / 62 px | 406 / 290 px | Same desktop dimensions as baseline |
| 1440 × 900 | 1440 / 1440 | Flex / 62 px | 538 / 290 px | Same desktop dimensions as baseline |

The **24 px increase in narrow dock height** is retained and documented: 237 → 261 px. It buys readable mode text and controls that fit. The short-viewport vertical-scroll constraint remains a separate future V03/layout concern, not part of this patch. At 375 px Windows' vertical scrollbar consumes 15 px, explaining the 360 px client width. At 701 px the pre-existing wider layout still truncates “Compartment” in its 113 px select; it has no document overflow. That unchanged intermediate-width issue belongs to V04 and was not broadened into the authorized mobile patch.

Production evidence: [320 px](evidence/visual/v01-320x740-implemented.png), [375 px](evidence/visual/v01-375x667-implemented.png), [390 px](evidence/visual/v01-390x844-implemented.png), [700 px](evidence/visual/v01-700x900-implemented.png), [701 px](evidence/visual/v01-701x900-implemented.png), [1366 px](evidence/visual/v01-1366x768-implemented.png), [1440 px](evidence/visual/v01-1440x900-implemented.png), and [pointer-exploded model](evidence/visual/v01-320x740-pointer-exploded.png). Narrow crops show [Compartment](evidence/visual/v01-320-compartment-toolbar.png), [Hierarchical](evidence/visual/v01-320-hierarchical-toolbar.png) and [Inventory](evidence/visual/v01-320-inventory-toolbar.png) in full.

No browser errors or failed requests were recorded. Local Markdown-link validation found no missing evidence files, and `git diff --check` passed for the assigned files. Existing test/build execution and integrated interaction acceptance are assigned to the manager after the shared batch; they were not rerun by this visual slice. No new test framework or CSS-mirroring unit test was added. V01 is ready for integrated review; no other visual ticket was implemented.

## Coordination and limitations

The manager allocated `src/style.css` exclusively to this pillar for V01; engineering owns interaction code. Further `src/main.ts` work for V02–V06 needs manager coordination. Education should approve discovery and detail hierarchy before markup changes. Engineering should integrate keyboard, focus, panel and reflow work rather than duplicate fixes. Anatomy must approve any tissue/source-boundary or coordinate-label changes; it exclusively operates live Blender during kickoff.

Requested additional anatomy views, **not performed here**: matched anterior/lateral/medial/Sole neutral renders; close ankle view with fascia and sheaths separately visible; the same camera with schematic compartment guides; and an unselected/selected tissue-boundary comparison in the app. Record source visibility, camera and lighting for each so a visual change cannot conceal a geometry or identity problem.

Kickoff checks actually run: live model load; desktop/narrow screenshots and DOM bounds; tibia tree selection; `/` focus; Sole preset; talar clinical selection and Locate; anatomy/details toggles; reset; sketch mode selection/keyboard step/reassembly. No browser page errors, console errors or failed requests were recorded in the final capture run ([errors.json](evidence/visual/errors.json)). V01's additional production checks are listed above. Historical test results are not presented as current evidence.

Tool limitations: the Playwright CLI was absent from the offline cache (`ENOTCACHED`). The bundled runtime was used without installing dependencies. Its default browser revision was unavailable, so the installed Chromium executable was selected explicitly. Native browser launch failed inside the sandbox, and an external browser could not reach the sandbox server; the successful audit ran its own server and browser together outside the sandbox. Both were closed on completion. No physical mobile, Safari/Firefox, screen-reader, colour-calibrated display, frame-rate benchmark or independent clinical review was performed.

Accessibility references checked for this audit: [W3C Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) for a persistent visible focus indicator; [W3C Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) for 24 px targets and exceptions; [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) for 320 CSS px content reflow and two-dimensional-content exceptions; [W3C Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for 4.5:1 ordinary text. These sources inform acceptance criteria; this focused visual audit is not a complete WCAG conformance assessment.

This pillar authored this report, its assigned evidence, the authorized V01 mobile rules in `src/style.css`, and ignored temporary cache output. No other application/model edits, shared-status edits, commits, dependency changes, branch changes, pushes or deployment. Kickoff and the assigned implementation slice are complete; pause for manager/user review.

## Batch 2 — compact coverage and teaching references

**Final checkpoint: styling complete; synchronized 94-entry model verified after PM's asset-ready signal.** The manager authorized only `src/style.css` for this slice. The accepted V01 rules were compared against `output/pillars/batch2-baseline-20261105/src/style.css` and are byte-for-byte unchanged, as is all CSS preceding the existing `.illustration-note` rule. No further CSS edits were needed during final verification.

Inspected Engineering's actual new markup: `.coverage-note` is a labelled section containing “Model coverage” and a paragraph near the description; `.anatomy-references` is a labelled section containing the existing `.sources` links after Function. Used Education's real AH, EDB and lumbrical content; no placeholder content or fabricated anatomy was injected.

The unstyled draft already wrapped without horizontal overflow and inherited a visible focus outline. The small production change therefore reuses the existing blue-grey `.illustration-note` treatment for `.coverage-note`, gives its heading a consistent 13 px size and its 14 px paragraph a compact zero-margin interior, and separates the block with 16 px vertical margins. Anatomy-reference headings match the existing 13 px section headings; links grow from 11 to 12 px with 1.55 line height and overflow wrapping. Existing source-link layout, icons, colours and keyboard outline are reused. No dock/panel redesign, new palette, controls, identity-label changes or content edits.

**Draft checks actually run:** [batch2-inspector.cjs](evidence/visual/batch2-inspector.cjs) uses private port 5174 and a fresh installed Chromium context. AH, EDB and lumbricals were each checked at **1440 × 900, 1366 × 768, 390 × 844 and 320 × 740**: 12 cases before styling and 12 after. Each case used the real search/selection/panel controls, inspected coverage and references, and pressed Tab from Isolate to the first anatomy citation. No document or inspector horizontal overflow occurred; the existing mint 2 px focus outline remained visible; long titles wrapped, including the multi-line lumbrical references. Screenshots at every requested width were opened and visually inspected. `git diff --check` passed.

| Width | Document scroll/client width | Inspector scroll/client width | Result after styling |
| --- | --- | --- | --- |
| 1440 | 1440 / 1440 | 301 / 301 | Coverage and 12 px sources fit |
| 1366 | 1366 / 1366 | 301 / 301 | No horizontal overflow |
| 390 | 390 / 390 | 309 / 309 | Long source titles and note wrap |
| 320 | 320 / 320 | 283 / 283 | Longest reviewed note and references remain readable |

Evidence is explicitly **pre-export draft**, not final acceptance: [unstyled measurements](evidence/visual/batch2-draft-unstyled/measurements.json), [styled measurements](evidence/visual/batch2-draft-styled/measurements.json), [desktop AH coverage](evidence/visual/batch2-draft-styled/1440-abductor_hallucis-coverage.png), [1366 px citation focus](evidence/visual/batch2-draft-styled/1366-extensor_digitorum_brevis-references-focus.png), [390 px EDB coverage](evidence/visual/batch2-draft-styled/390-extensor_digitorum_brevis-coverage.png), [320 px lumbrical coverage](evidence/visual/batch2-draft-styled/320-foot_lumbricals-coverage.png), and [320 px long references/focus](evidence/visual/batch2-draft-styled/320-foot_lumbricals-references-focus.png).

The viewer reported `Model unavailable: Invalid metadata displayName for foot_lumbricals` during both draft runs while catalogue changes awaited synchronized export. The message was retained and recorded as the expected transition. It was resolved in the final loaded-model run below. Temporary Vite cache is under ignored `output/pillars/visual/batch2-vite-cache`; owned browser/server processes closed normally.

### Final loaded-model verification

After the PM asset-ready signal, ran `node docs/pillars/evidence/visual/batch2-inspector.cjs --final` successfully on private port 5174 with Chromium **153.0.8010.12**. All **12 cases** (AH, EDB and lumbricals at four widths) required and received the **Z-Anatomy · CC BY-SA 4.0** ready state. The GLB JSON contains **94 meshes**. PM confirmed the plantar-interossei candidate was excluded; no additional structure is presented or expected by this visual slice.

All 12 cases passed document/inspector horizontal-width checks. All 12 Tab-to-citation checks retained the visible 2 px mint focus outline. **32 citation items** were measured for text/layout across the matrix; long titles wrapped without horizontal overflow. Final document/inspector widths match the draft table above. The earlier mobile Explode layout remains grid/77 px at 390 and 320, and flex/62 px at desktop widths. There were **zero page errors, error-console messages or failed requests**. Representative title, coverage and reference-focus screenshots at every requested width were opened and visually inspected; the partial-source identity remains visible in the lumbrical title and the coverage text remains reachable through the existing inspector scroll.

Final evidence: [1440 px AH with loaded anatomy](evidence/visual/batch2-final/1440-abductor_hallucis-overview.png), [1366 px EDB citations/focus](evidence/visual/batch2-final/1366-extensor_digitorum_brevis-references-focus.png), [390 px EDB coverage](evidence/visual/batch2-final/390-extensor_digitorum_brevis-coverage.png), [320 px lumbrical identity](evidence/visual/batch2-final/320-foot_lumbricals-overview.png), [320 px long citations/focus](evidence/visual/batch2-final/320-foot_lumbricals-references-focus.png), [measurements](evidence/visual/batch2-final/measurements.json), and [verification summary](evidence/visual/batch2-final/verification-summary.json). The full directory also includes coverage and reference views for each entry/width. Existing panel occlusion and vertical scrolling remain unchanged and outside this bounded styling assignment.

The [fingerprint record](evidence/visual/batch2-final/fingerprints.json) pins 11 source/asset files used for final acceptance; all 11 were rehashed after the run and unchanged. Key SHA-256 values:

| File | SHA-256 |
| --- | --- |
| `src/style.css` | `144a986c2d9883a4652001b83e1ebe827684715c0118fb99243df8dfca942fac` |
| `src/main.ts` | `87dfb0c73517ffc5de5453f6cefac4d3442a06ec604220c869e9981f77dccabd` |
| `src/catalogue.ts` | `60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557` |
| `public/models/right-lower-leg.glb` | `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda` |

This is final presentation verification, not an independent geometry/anatomy validation or a new tests/build result. Engineering and PM own those integrated acceptance checks. No extra styling or production-file changes were made after freeze. Batch 2 visual work is complete and paused for PM/user review.

## Batch 3 — mobile Search, Locate and retained notes

**CSS freeze accepted by PM.** Visual owns CSS only; Engineering owns panel markup/state and focus transfer. Production changes are exactly three appended CSS rules, using the existing colour tokens:

- `.search-box:focus-within`: mint border plus 2 px outline with 2 px offset. The baseline input's own outline remains suppressed, so this gives the Search flow an obvious visible container focus state.
- `#detail:focus-visible`: 2 px mint outline inset 3 px, making Engineering's deliberate focus transfer to the reading panel visible without clipping outside its scroll area.
- `.return-to-notes`: compact absolute viewport control, 16 px from the right and 82 px from the bottom, at least 38 px high, 12 px text and 16 px icon. It uses existing panel/mint tokens. No `display` rule overrides `[hidden]`; its existing 2 px button focus outline is reused.

PM and Education approved the wording **Back to clinical notes** and Engineering supplied the actual direct child of `#viewport`, with `data-action="return-notes"` and `aria-controls="details-panel"`. The control occupies the lower-right area, clear of the title, toolbar and hint. Visibility, inert state, selection-to-reading transfer, canvas focus, return target, note scroll and breakpoint behavior remain Engineering's code. Visual did not edit markup, content, models, controls or the general dock/panel layout.

### Before/after evidence and results

[flow.cjs](evidence/visual/batch3/flow.cjs) ran a private loopback server on **5174** and fresh Chromium **153.0.8010.12** contexts at **320 × 740, 390 × 844, 768 × 1024 and 1440 × 900**, DPR 1. Each width has a pointer flow and a keyboard-activated flow. It searched AH, selected/read the structure, opened the existing midportion Achilles card, invoked Locate, and on narrow layouts returned to the retained notes. Keyboard activation uses actual Enter after focusing a current control; this is not a claim that every tab stop or screen-reader path was independently audited. `/` itself was exercised from the closed baseline state, and focus was inspected in the Search, detail, canvas and return-button states.

The baseline serves committed `313b366` main/CSS snapshots from ignored `output/pillars/visual/batch3-baseline/` through a local Vite read hook; it is unaffected by concurrent Engineering edits. It recorded **36 states**, showing the hidden Search shortcut failure on 320/390 and the drawer remaining open after Locate at 320/390/768. The styled integrated run recorded **45 states across eight journeys**, including **six successful narrow Locate/return cases**. Its exact interaction revision is pinned below.

| Check actually performed | Result |
| --- | --- |
| Search visible focus | Existing mint outline visible in all eight Search states; `/` opens and focuses Search on phones |
| Reading focus | Visible inset outline after keyboard selection/clinical activation/return at 320/390/768 |
| Locate exposes model | Six narrow cases close the overlay and focus the real canvas; keyboard canvas outline visible |
| Return retains active reading | All six direct Locate/return cases preserve heading, complete note text and the scroll position measured before Locate |
| Return button placement | No bounding-box intersection with viewport title region, toolbar or interaction hint in any visible-control capture |
| Hidden / desktop state | Hidden buttons compute to `display:none`; return control never appears at 1440; only one overlay drawer at a time |
| Horizontal overflow | Zero document overflow cases across all 45 styled states |
| Desktop layout | All matching 1440 px canvas/left/right panel geometry equals the baseline; focus styling changes no dimensions |
| Prior accepted CSS | Complete prior stylesheet remains unchanged after normalizing Git LF / working-copy CRLF; only the three rules above are appended |
| Geometry/content/palette | `viewer.ts`, catalogue, tissue palette, clinical conditions, landmarks and GLB hashes equal baseline |
| Browser/whitespace | No page errors, error-console messages or failed requests; `git diff --check` passed |

Representative screenshots at all four widths were opened and visually inspected. Compare [baseline Search](evidence/visual/batch3/baseline/320-keyboard-02-search.png) with [focused Search](evidence/visual/batch3/final/320-keyboard-02-search.png); [baseline Locate obstruction](evidence/visual/batch3/baseline/320-pointer-05-locate.png) with [320 px exposed model](evidence/visual/batch3/final/320-keyboard-05-locate.png) and [return-control focus](evidence/visual/batch3/final/320-keyboard-06-return-focus.png). Also inspect [320 px reading focus](evidence/visual/batch3/final/320-keyboard-03-read.png), [390 px returned notes](evidence/visual/batch3/final/390-pointer-07-return.png), [768 px exposed model](evidence/visual/batch3/final/768-keyboard-05-locate.png), [768 px returned notes](evidence/visual/batch3/final/768-keyboard-07-return.png), and [1440 px unchanged inspector layout](evidence/visual/batch3/final/1440-keyboard-05-locate.png).

[Verification summary](evidence/visual/batch3/verification-summary.json), [baseline state measurements](evidence/visual/batch3/baseline/states.json), [styled state measurements](evidence/visual/batch3/final/states.json), and [tested file fingerprints](evidence/visual/batch3/final/fingerprints.json) retain exact evidence. The final-directory name denotes the frozen **visual CSS** run; it does not supersede Engineering's later interaction fixes.

| Tested file | SHA-256 |
| --- | --- |
| `src/style.css` — accepted freeze | `a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d` |
| `src/main.ts` — interaction revision in these captures | `e2de920b80e538dbd0ce48db160169e0dc6f62a14fbebfe820f07afafa1827e7` |
| `public/models/right-lower-leg.glb` — preserved | `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda` |
| `src/tissue-palette.json` — preserved | `5d2b2b6ff71cea1b07ca5124aab6a185df81b0e6c1459ef78bb0f0331092bf8e` |

**Capture scope:** the post-capture hash check found that Engineering subsequently changed `main.ts` to fix a stronger cross-card/nonzero-scroll reproduction and resize focus loss. Those extended paths were not proven by the earlier direct Locate/return capture. The targeted final follow-up below covers the resize/focus changes and unchanged return-control layout. Engineering/PM's final matrix covers the broader interaction and scroll paths. The CSS hash remains unchanged; this visual slice did not rerun their tests/build or modify their code.

Harness notes: the first baseline attempt stalled before any capture and was interrupted; its precise cause was not established. The completed retry used bounded font readiness and progress output; all eight journeys reported fonts ready. A raw stylesheet-prefix check initially compared repository LF with Windows CRLF and failed; the corrected newline-normalized check confirms all prior rules are unchanged. These instrumentation findings are not presented as app regressions. Owned browser/server processes closed after successful runs; all caches remain under ignored `output/pillars/visual/`. No dependency, commit, push, publication or wider refinement was performed. Paused after the bounded visual slice for PM integration.

### Final targeted resize/focus follow-up

After Engineering's final freeze, ran [resize-final.cjs](evidence/visual/batch3/resize-final.cjs) against the actual current production sources in Chromium **153.0.8010.12**. This was the requested targeted follow-up, not a repeat of the eight-journey matrix above. The real model and fonts loaded; all **eight checks passed**, with zero page errors, error-console messages, failed requests or document horizontal overflow. Every checked focus target was visible, outside inert content, and had a solid 2 px focus outline. All eight screenshots were opened and visually inspected.

| Final check | Observed result |
| --- | --- |
| Search becomes hidden at 700 px | Focus moves to the visible anatomy opener |
| Anatomy opener becomes hidden at 701 px | Focus moves to the canvas |
| Keyboard clinical-card activation at 1000 px | Open notes receive visible reading focus |
| Open notes become a fixed panel at 1001 px | Reading focus stays on the visible detail panel |
| Fixed notes become hidden at 1000 px | Focus moves to the visible details opener |
| Details opener becomes hidden at 1001 px | Focus moves to the canvas |
| Locate/return-control layout at 320 × 740 | Canvas focus visible; control position and dimensions exactly match the earlier CSS capture |
| Return-control layout at 768 × 1024 | Canvas focus visible; control position and dimensions exactly match the earlier CSS capture |

The [results and start/end fingerprints](evidence/visual/batch3/resize-final/results.json) show that both source files stayed unchanged throughout the run:

| File | Final SHA-256 |
| --- | --- |
| `src/main.ts` | `b074840dc1fa421aa3b6d7343fd01401eba3102cc6a8d69441a147a59c5aac44` |
| `src/style.css` | `a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d` |

Evidence: [700 px anatomy-opener focus](evidence/visual/batch3/resize-final/01-search-hidden-at-700.png), [701 px canvas focus](evidence/visual/batch3/resize-final/02-anatomy-toggle-hidden-at-701.png), [1000 px reading focus](evidence/visual/batch3/resize-final/03-narrow-notes-open-at-1000.png), [1001 px retained reading focus](evidence/visual/batch3/resize-final/04-notes-fixed-at-1001.png), [1000 px details-opener focus](evidence/visual/batch3/resize-final/05-notes-hidden-at-1000.png), [1001 px recovered canvas focus](evidence/visual/batch3/resize-final/06-details-toggle-hidden-at-1001.png), [320 px unchanged return control](evidence/visual/batch3/resize-final/320-return-layout.png), and [768 px unchanged return control](evidence/visual/batch3/resize-final/768-return-layout.png).

No additional CSS or interaction changes were needed. The earlier full visual matrix remains evidence for the frozen styling at its recorded interaction revision; this final record adds the requested checks on the final Engineering revision. Broader scroll-restoration tests and build remain Engineering/PM's checks. Visual work is complete and paused for integration.

**Final outcome — PM accepted:** PM reviewed the [eight passing targeted checks and matching source hashes](evidence/visual/batch3/resize-final/results.json) (`main.ts` `b074840d…`, CSS `a4c6f2b0…`) and accepted the visual gate. No further captures, checks or refinement are required. Visual work is finished; PM owns commit and publication.
