# Engineering quality and accessibility

Audit frozen: **2026-11-05, 20:58 AWST (12:58 UTC)**. Application baseline: `09e7161`, checkout HEAD `4b91cf2`. `src/main.ts` and `src/viewer.ts` were unchanged during the audit. Shared PM documents and the Visual pillar's `src/style.css` work are concurrent authorized changes. This report separates baseline observations from the explicitly authorized repair batch appended below.

The atlas loads and its nine existing tests pass. The highest-value first repairs are keyboard focus preservation when anatomy controls rerender and visibility synchronization when Focus reveals a hidden structure. Both are reproduced against the real app. Follow-on work should address obscured focus in mobile panels, persistent graphics errors, control semantics, live reduced-motion preferences, and renderer lifecycle. No framework, dependency replacement, geometry change, or anatomical filler is needed.

## Evidence and baseline

All scripts and results are under [evidence/engineering](evidence/engineering/). These are diagnostic browser checks, not additions to the production test suite. They use fresh isolated browser contexts, local port **5177**, the shipped model, and the installed Playwright runtime. Screenshots listed here were opened and visually inspected.

| Check actually run | Result and evidence |
| --- | --- |
| `npm test`, root, Node 24.13.1 / npm 11.10.0 | **9 passed, 0 failed**, 3,542 ms test-runner duration. [Full log](evidence/engineering/npm-test.txt). Tests cover GLB metadata/Draco/source colours, invalid contracts and provenance, marker inclusion/registration, partition conservation, layer membership and layout bounds. They do **not** exercise DOM focus, viewer interaction or graphics lifecycle. |
| Initial `npm run build -- --outDir docs/pillars/evidence/engineering/build` in PowerShell | Invocation failure: the PowerShell npm shim consumed `--outDir`, causing Vite to treat the path as its root; entry HTML not found. This was a harness invocation error, not a passing build or a source regression. [Failed log](evidence/engineering/npm-build.txt). |
| Corrected `npm.cmd run build -- --outDir=docs/pillars/evidence/engineering/build` | **Passed** TypeScript and Vite; 1,580 modules; 18.46 s Vite duration. Existing warning: Three chunk 534.51 kB minified / 135.73 kB gzip exceeds Vite's 500 kB threshold. [Log](evidence/engineering/npm-build-corrected.txt). Generated output subsequently moved to ignored `output/pillars/engineering/build` at PM direction; it is not a report deliverable. |
| Live core flows | [Executable audit](evidence/engineering/audit-core.js), [complete structured observations](evidence/engineering/core-results.json), [initial ARIA snapshot](evidence/engineering/browser/page-2026-11-05T12-50-31-418Z.yml). |
| Recovery, mobile, reduced motion, lifecycle and performance | [Executable audit](evidence/engineering/audit-reliability.cjs), [results including machine, browser, timings and intentional failures](evidence/engineering/reliability-results.json), [run log](evidence/engineering/reliability-run.txt). |

The core audit temporarily captures the live viewer through a one-call public-method wrapper, then restores the method. This allows comparison of DOM counts with actual visible meshes without changing source. Performance collection temporarily times `composer.render`, and failure checks deliberately abort the GLB request, deny WebGL creation, or invoke `WEBGL_lose_context`. These induced errors are labelled; no uninduced JavaScript page error was recorded by the reliability run.

Desktop captures: [default](evidence/engineering/browser/desktop-baseline.png), [Sole](evidence/engineering/browser/sole.png), [clinical overlay](evidence/engineering/browser/plantar-overlay.png), [inventory](evidence/engineering/browser/inventory.png). These record behaviour and presentation, not independent medical validation.

## Reproduction and verification matrix

O = observed in live browser; S = source-confirmed; H = hypothesis requiring a further check. Baseline findings below remain historical evidence after the repair batch.

| Flow / reproduction | Baseline observation | Verification target / ticket |
| --- | --- | --- |
| Fresh load | O: licence badge reaches ready, 69/94 initially visible; source GLB fetched, 94 pieces. | Preserve model contract and intentional hidden defaults. |
| `/`, type `tibia` | O: search focuses; eight matching labels returned. Empty query result and Clear search are available. | Search typing must retain focus. Mobile `/` differs below. |
| Focus Tibia button, Enter; then Tab | O: detail becomes Tibia, but `activeElement` becomes BODY; next Tab returns to Bones disclosure. Collapse Bones and Clear search also lose focus. S: `renderTree()` replaces every descendant with `innerHTML`, `main.ts` baseline lines 65–75. | E1: preserve same logical control; meaningful fallback for removed controls. |
| `F`, `I`, `H`, `R` after selecting Tibia | O: focus camera works, isolation gives 1 visible, hiding gives 0, reset restores 69. These global shortcuts keep working after focus is lost, masking the navigation defect. | E1/E2: retain focus and match visible/count/eye state. |
| Isolate Tibia → Hide → Focus | O: one mesh becomes visible, while footer remains **0 / 94 visible**, row retains `is-hidden`, eye says Show Tibia. S: `viewer.focus()` deletes the hidden ID and applies it; `main.ts` focus case does not render the tree. | E2: all focus entry paths synchronize the DOM. |
| Help open, Tab, Escape | O: initial focus Close help, Tab reaches source link; Escape closes and restores opener. Native focus cycling can include browser chrome (BODY observed); this is not claimed as a custom focus-trap failure. O/S: dialog has **no accessible name**. | E4: label native dialog, preserve native modal behaviour. |
| Structure tab → Tab → Left | O: Tab enters inactive Clinical tab; Left then activates Clinical again because handler toggles the selected state rather than using the focused tab. Both tab indices are 0. | E4: roving tab stop and navigation from the focused tab. |
| Focus Help button, press H | O: Tibia becomes hidden. S: document-wide character shortcuts have no off/remap mechanism. | E4: scope or offer a disable option; retain visible button paths. |
| Toggle Anatomical fascia; toggle guides; Restore all | O: 69 → 75 → 79 → 69 visible; six sheets and four guides change independently. | Preserve layer membership, labels, default hiding and schematic distinction. |
| Plantar card → FHL sheath card → Clear overlay | O: each reveals its relevant hidden structure (70 visible); previous reveal returns hidden on switching, clearing restores 69. Region filter limits chips. | Preserve temporary reveal restoration. This is a UI/state check, not validation of the medical text. |
| Sole → select Tibia → Focus | O: camera goes below foot; ground does not obstruct sole view; focus maintains viewing direction. | Preserve underside access and direction. |
| Clip enabled, Home/End | O: plane reaches 10/590 mm; reset disables clipping. Minor S/O inconsistency: reset leaves DOM at 590 mm while internal disabled plane is 300; re-enabling reads 590, so no observed active cutting mismatch. | Record as deferred consistency issue; outside current two-defect patch. |
| All three explode modes to 100%, then Reassemble | O: positions remain finite; inventory fits; reassembly maximum mesh/base error <0.000001 mm (floating-point rounding). Existing pure-layout tests verify no inventory bounding-box overlap. | Keep geometry/layout unchanged; visual reflow owned by Visual. |
| 390×844, open anatomy and select Tibia | O: selection works but focus lost; inspector remains behind separate panel. | E1 fixes loss; panel workflow is E3, coordinated with Visual/Education. |
| 390×844, keyboard-activate Plantar card | O: details drawer opens; active chip and next Tab target stay behind it (`elementFromPoint` confirms obstruction). Locate leaves drawer over most of model. Escape clears the condition but leaves drawer open. Toggle buttons lack expanded/controls state. [Screenshot](evidence/engineering/browser/mobile-clinical-focus.png). | E3: deliberate drawer focus/return/dismissal behaviour. |
| 390×844, drawers closed, `/` | O: hidden search cannot receive focus; focus stays on details-toggle button. | E3: open anatomy panel before focusing search. |
| Reduced motion at load vs changed while open | O: initial reduce reaches final preset by 50 ms; changing to reduce in a loaded page leaves viewer's cached flag false and preset visibly progresses until settled. S: one-time `matchMedia(...).matches`, `viewer.ts:25`. | E6: honour live preference change, dispose listener. |
| GLB fetch failure | O: persistent Model unavailable message; catalogue remains usable; status incorrectly says Interactive 3D; no in-app retry/reload control. Restoring route and reloading succeeds. [Screenshot](evidence/engineering/browser/model-load-error.png). | E5: consistent, actionable recovery state. |
| WebGL constructor unavailable | O: catalogue usable; persistent explanation and Catalogue mode; badge remains Loading anatomy. [Screenshot](evidence/engineering/browser/webgl-unavailable.png). | E5: stop implying loading is in progress. |
| Lose WebGL context, wait 5.5 s | O: viewport blank; toast expired; badge still licence/ready and status Interactive 3D; no persistent error. Reload recovers. [Screenshot](evidence/engineering/browser/context-lost.png). | E5: persistent loss state and keyboard-reachable recovery. |
| Idle after load/selection, sample 3 s | O: **251 composer renders** despite settled camera; idle is not demand-rendered in this sample. H: global GSAP timeline activity keeps `dirty` true (`viewer.ts:135–142`); root cause must be traced before patching. | E7: investigate and verify demand rendering with an actual count. |
| Call viewer.dispose with pass-dispose instrumentation | O: canvas removed and dead flag set, but zero calls to registered RenderPass/OutlinePass/OutputPass disposal. S: installed EffectComposer.dispose only releases its own two targets/copy pass; OutlinePass owns additional targets/materials. | E8: dispose owned passes; no claimed leak size without repeated memory measurement. |

## Small performance sample — diagnostic only

Windows 11 Home 10.0.26300, Intel i7-12700H (20 logical CPUs), 15.73 GiB RAM. Headless Chromium **153.0.8010.12**, ANGLE Intel Iris Xe via Direct3D11; no CPU/network throttling. Viewport **1440×1000**, DPR 1, canvas **870×638**. Other project chats and desktop apps were concurrent. This is **not** a representative-device benchmark or a claim of stable 60 fps.

One fresh-context navigation to the already-running **development** server observed ready + fonts at ~3,971 ms; this is a polling upper bound, not an instrumented exact first-ready time. DOMContentLoaded ~1,309 ms; GLB transfer ~14.9 ms / 697,976 payload bytes. Five observed startup long tasks were 1,129, 93, 297, 252 and 59 ms. Attribution is not profiled: these include development module evaluation and rendering, not just model decoding.

| Sample | Duration | rAF intervals (median / p95) | >33.34 ms intervals | Composer calls | Composer CPU submission median / p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Idle, Tibia selected, after settling | 3,014 ms | 10.0 / 20.6 ms | 3 / 250 | 251 | 2.6 / 3.5 ms |
| Sole → Anterior → Posterior → Medial, 1 s pauses | 4,612 ms | 10.0 / 20.1 ms | 1 / 410 | 411 | 2.5 / 3.3 ms |

There were no >50 ms long tasks in these two samples. rAF intervals are scheduling observations, not completed GPU-frame measurements; compositor CPU duration excludes GPU completion. The idle render count warrants a focused repair before broad rendering optimizations. The bundle-size warning alone does not justify dependency churn or arbitrary chunk splitting.

## Prioritized tickets

Effort: S = small isolated repair; M = several linked interaction states requiring browser verification. Priority is ordered within this pillar; PM coordinates the integrated batch. All tickets preserve stable IDs, attribution, geometry, provenance and uncertainty text.

| Ticket | Problem and bounded scope | Files / dependencies / effort | Acceptance and verification |
| --- | --- | --- | --- |
| **E1 — P1 Keep keyboard position in anatomy controls** | Rerender removes active button. Restore the same action+ID inside the tree; Clear search falls back to search. Keep focus outside tree untouched. | `src/main.ts`; browser regression evidence; no dependency; **S**. First-ticket spec below. | Selection, per-part and group visibility, system and compartment disclosures are repeatable by keyboard without BODY focus; Tab progresses normally; no focus theft from search/canvas/toolbar. |
| **E2 — P1 Synchronize revealed visibility** | Focus reveals hidden anatomy without refreshing count/eye/row. Refresh presentation at the shared UI focus dispatch. Later cross-pillar reproduction also requires Focus to admit its target to an existing isolation set. | `src/main.ts`, `src/viewer.ts`; depends on E1 to avoid reintroducing loss; **S**. | Isolate/hide/focus shows 1 visible and Hide Tibia, then reset 69; toolbar, F and pointer double-click paths verified. Focus on a newly selected part preserves the previously isolated context while admitting the target. Do not expand into clipping/reset policy changes. |
| **E3 — P1 Make mobile panels a complete keyboard flow** | Auto-opening details obscures the focused clinical chip; hidden search shortcut fails. Define drawer opening focus, Escape/close return focus, expanded/controls semantics and Locate behaviour. | `src/main.ts`, later CSS coordination; **M**. Depends on Visual choosing nonmodal versus modal drawer design and Education's selection-to-reading flow. | At 390×844, keyboard users can search, select, read, locate and return; no obscured Tab stops; header toggles announce state. Check also 768 px and desktop breakpoint transitions. Visual separately owns 320 px Explode overflow. |
| **E4 — P2 Complete existing accessibility semantics** | Unnamed help dialog; two tab stops and wrong arrow behaviour; global character shortcuts can fire from unrelated controls. Fix existing controls, not a new ARIA tree widget. | `src/main.ts`; **M**. Coordinate shortcut wording with Education. | Label help; one active tab in tab order; Left/Right from focused tab work; provide shortcut disable/remap or component-focus scope; screen-reader smoke check plus browser keyboard assertions. |
| **E5 — P2 Make graphics failures persistent and recoverable** | Context-loss warning disappears while blank viewer claims ready; load and constructor failures disagree with status/badge. Centralize finite loading/ready/error presentation and a reload/retry action. | `src/main.ts`, `src/viewer.ts`; **M**. Keep catalogue available; no backend or primitive fallback. | Induced GLB/decoder failure, WebGL unavailable and context loss each have persistent named status and keyboard-reachable recovery; successful reload clears error. Do not retry indefinitely. |
| **E6 — P2 Honour reduced motion when preference changes** | Cached initial preference ignores live OS change. Subscribe to media query changes; finish active camera/explosion tweens when reduction is enabled; release listener on disposal. | `src/viewer.ts`; **S**. Existing CSS rule already removes CSS transitions. | Start with reduce and switch to reduce after load: presets, focus and explode immediately settle; geometry/camera end states unchanged; listener removed at teardown. |
| **E7 — P2 Stop unnecessary settled renders** | 251 renders in 3 s of idle. Trace dirty state and app-owned tweens before changing scheduling. Preserve controls damping and overlay/label updates. | `src/viewer.ts`; **M**. No new rendering dependency or FPS promise. | After motion settles, no repeated composer renders until resize/interaction/state change; moving samples still update and finalize; hidden-document resume works. Record instrumented counts on same harness and an actual representative device later. |
| **E8 — P3 Dispose owned post-processing resources** | Pass disposal never called; compositor cleanup does not cover those pass resources. Dispose owned passes once; review pending-load/dead guard and HMR listeners within lifecycle scope. | `src/viewer.ts`, `src/main.ts` only for event cleanup if necessary; **S–M**. Installed Three source is authority. | Spies verify each owned disposable pass cleaned once; cancel RAF/tweens and observer; late resolved model disposed. Repeated create/load/dispose browser sample checks stable resource trends; no leak-size claim from one cycle. |

## Implementation-ready first ticket — E1

**User outcome:** I can Enter/Space a structure, toggle its eye or collapse a group and continue from that control without navigating back through the list.

**Reproduce:** Desktop, ready badge. `/` → type `tibia`; focus the Tibia result and Enter. `document.activeElement.tagName` becomes `BODY`. Tab goes to Bones. Focus Bones and Enter twice: the first operation loses focus, so the second no longer operates Bones. Clear search has the same removal problem.

**Cause:** `renderTree()` replaces the tree's contents. `data-action` + `data-id` already identify the intended controls; keeping whole old elements is unnecessary. Search input, toolbar and canvas are outside that replacement boundary.

**Patch boundary:** Modify `renderTree()` only for focus preservation. Before replacing contents, capture the focused tree control's action/id (only if focus is inside the tree). After render/icons, restore the matching button with `preventScroll`. If it was intentionally removed and has no remaining equivalent, focus Search as the predictable fallback. Reuse stable identifiers, not translated accessible names or array positions. Do not apply this to unrelated active controls. No new state framework or dependency; without this local capture, the browser cannot preserve focus on deleted DOM.

**Narrow regression cases:**

1. Search stays focused while typing; select Tibia with Enter and Space; pressed state/detail are correct; focus remains Tibia; next Tab reaches its visibility button.
2. Hide/Show Tibia twice by keyboard; same action+ID retains focus despite accessible name changing; count updates.
3. Collapse/expand Bones and a muscle compartment repeatedly, plus toggle a system eye; focus remains the matching disclosure/control; expanded state changes correctly.
4. Empty search → keyboard Clear search; query clears and focus falls back to Search.
5. Trigger selection from the canvas or focus from toolbar; tree rerenders never move focus into the tree. Include mobile open anatomy panel and ensure visible focus.

Run these as actual browser assertions in the existing local harness, then `npm test` and `npm.cmd run build -- --outDir=output/pillars/engineering/build`. Do not use source-text assertions or a mocked anatomy model to prove DOM behaviour. A browser regression script in this pillar's evidence directory is sufficient for this batch; CI packaging can be decided by PM later.

## Cross-pillar decisions and boundaries

- **Visual:** owns responsive layout and the 320 px Explode overflow patch. Engineering supplies focus state/semantics and failure states; avoid overlapping `main.ts` ownership during integration. The mobile drawer needs a shared design decision, not isolated CSS and focus patches that disagree.
- **Education:** coordinate keyboard selection-to-detail and clinical Locate behaviour; structure descriptions/references remain content work. This audit makes no new anatomical or diagnostic claims, and does not treat a visible marker as validated anatomy.
- **Anatomy:** preserve the 94-entry contract, source-registered coordinates, source licensing, default-hidden uncertain structures, schematic guides and clinical uncertainty. No Blender was operated; no GLB or catalogue was edited.
- **PM:** owns shared status, integration and final acceptance. Baseline logs belong to Engineering; broader post-integration checks are PM's responsibility unless reassigned.

## Standards, source references and limitations

Keyboard-order recommendations follow [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). Mobile obscured-focus handling should be reviewed against [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html); the observed obstruction is recorded, but this is not a complete WCAG conformance audit. [W3C Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) supports one active tab stop and arrow navigation, and [Dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) requires an accessible dialog name. Global character shortcuts need an off/remap mechanism or focus scope under [W3C Character Key Shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html). These are primary accessibility sources, checked during the audit.

Lifecycle evidence is based on the actual installed `node_modules/three/examples/jsm/postprocessing/EffectComposer.js:352`, `OutlinePass.js:246`, `OutputPass.js:130`, and `src/viewer.ts:146`. The public Three manual URLs attempted returned 404; no claim relies on those pages. `model.ts:27–47` already disposes loaded source geometry and Draco in `finally`; `viewer.load` disposes a successfully resolved model after viewer death. Error/partial-construction cleanup and repeated load memory were not exhaustively profiled.

No NVDA/JAWS/VoiceOver session, touch device, Firefox/Safari, assistive switch hardware, full contrast/target-size audit, physical-device FPS benchmark, or independent clinical validation was run. ARIA snapshots/DOM focus are not equivalent to screen-reader output. Performance was a single diagnostic sample with concurrent work. Core captures preceded the Visual CSS repair; reliability evidence was collected during concurrent CSS work and is not a visual before/after comparison. Future checks should capture the actual integrated stylesheet.

Tool limitations resolved: the browser connector inventory was empty; the Bash wrapper failed sandbox access; registry fallback failed `ENOTFOUND`; locally cached Playwright/Chromium worked outside the sandbox with the local server. No dependency was installed. Only Engineering's own browser/server were used.

## Authorized repair batch

At audit completion, PM explicitly authorized **E1 and E2 only**, with exclusive ownership of `src/main.ts` and `src/viewer.ts` if necessary. PM then supplied Education's related reproduction: isolate Cuboid → select Abductor hallucis → Focus, which left only Cuboid visible. The regression reproduced it before repair. The authorized policy is to admit the focused structure to the existing isolation set, retaining its earlier visible context. Other tickets remain proposed, not silently authorized.

**Completed changes:**

- `src/main.ts`: `renderTree()` captures only an active button inside that tree, keyed by its existing `data-action`/`data-id`; after replacing the HTML, it restores the equivalent button without scrolling. An intentionally removed control (Clear search) falls back to Search. Search input, toolbar and canvas focus remain untouched. The shared Focus action now refreshes tree/count/eye presentation after the viewer mutation; toolbar, detail button and F use this action.
- `src/viewer.ts`: explicit `focus(id)` removes that ID from hidden and adds it to any existing isolation set before applying visibility. It does not restore unrelated anatomy or replace the prior isolation context. Double-click already picks visible geometry; its focus behaviour and camera direction are preserved.

**Verification completed:**

| Check | Result |
| --- | --- |
| [Focused browser regression](evidence/engineering/focus-regression.cjs) before patch | **2 passed / 10 failed**, including independently reproduced cross-selection isolation failure. [Results](evidence/engineering/repair-before-results.json), [log](evidence/engineering/repair-before-run.txt). |
| Same regression after patch | **12 passed / 0 failed**, no JavaScript page errors. [Results with timestamp and source/CSS hashes](evidence/engineering/repair-after-results.json), [log](evidence/engineering/repair-after-run.txt). Includes Enter/Space/Tab progression, per-part/system visibility, system/compartment disclosures, Clear search fallback, toolbar and I/H/F/R, retained isolation context, real canvas double-click, and 390 px open-panel keyboard use. |
| Mobile focus visual inspection | [After screenshot](evidence/engineering/browser/repair-after-mobile-focus.png) visibly retains focus on Tibia. Current Visual CSS reflow is included in this integrated screenshot; Engineering did not edit CSS. |
| Project tests after code patch | **9 passed / 0 failed**, [log](evidence/engineering/repair-npm-test.txt). |
| TypeScript + production build after code patch | **Passed**, Vite 8.57 s; same Three chunk warning. [Log](evidence/engineering/repair-npm-build.txt). Output is ignored `output/pillars/engineering/build`. |
| `git diff --check -- src/main.ts src/viewer.ts` | Passed. |

One initial post-patch browser run hit an **audit instrumentation error**: Vite's changed module was loaded with a timestamp query, while the harness imported a second unversioned class, so it could not capture the live viewer. That is retained as [harness error log](evidence/engineering/repair-harness-error.txt) and [results](evidence/engineering/repair-harness-error-results.json), not counted as application failures or passes for affected state assertions. The harness now imports the exact already-loaded resource URL and asserts capture before tests. Production code needed no change for that harness correction.

Reproduce the final check from the project root with the installed runtime:

```powershell
npm.cmd run dev -- --port=5177 --strictPort
# In a second terminal, while the server is running:
node docs/pillars/evidence/engineering/focus-regression.cjs after
```

The evidence script may require the same normal sandbox approval for local Chromium as the original run. It creates and closes only its own browser context. No dependency/package file, geometry, catalogue, clinical copy, clipping behaviour, CSS, shared status, Git history, or hosting configuration was changed by Engineering. The two source changes and report/evidence are uncommitted for PM integration. The remaining E3–E8 findings and limitations above are unchanged; no general hardening backlog was implemented.

## Batch 2 — teaching, coverage and export integrity

**Implementation readiness checkpoint (2026-11-05, 21:28 AWST):** the assigned `src/main.ts` display and `tests/atlas.test.ts` checks were implemented, with E1/E2 intact. Validation waited for PM's export-complete signal; the previous GLB still had old teaching text and the old lumbrical label at that checkpoint. The final result below supersedes that pending state.

- Optional nonempty `coverage` renders in a named **Model coverage** section immediately after the description and before the existing provenance note. It does not turn a model limitation into a claim about normal anatomy.
- Optional explicitly authored `teachingReferences` render in a named **Anatomy references** section after Function, using `.anatomy-references` and existing `.sources`. Titles and href attributes are HTML-escaped; links must be valid explicit HTTPS and receive `_blank` / `noopener noreferrer`. Missing fields or no valid references produce no empty heading. `wikiUrl` is never consulted by this presentation.
- New integrity checks validate registry/catalogue/manifest membership, duplicate IDs, supplement-to-catalogue propagation of the optional fields, nonempty optional fields, titled valid HTTPS references and duplicate reference URLs. A separate check compares current catalogue description, attachments, action, labels, coverage and teaching references against every shipped GLB node. It derives expected values from the catalogue, not prose snapshots or fixed part counts. The manifest remains a geometry/provenance summary; no invented teaching fields are required there.
- Production ownership is `src/main.ts` and `tests/atlas.test.ts` only. Education owns schema/content, Visual owns CSS, and Anatomy owns the final coordinated exports. This batch does not change the existing clinical content or viewer geometry.

Readiness checks: `git diff --check` and standalone TypeScript passed for the implementation; [typecheck log](evidence/engineering/batch2/typecheck-ready.txt). The [smoke script](evidence/engineering/batch2/smoke.cjs) passes Node's syntax check and owns a short-lived loopback server/context on 5177. It derives current membership and accepted additions from catalogue versus the batch baseline, uses actual loaded Vite module URLs for temporary instrumentation, and includes safe-rendering fixtures, old uncertainty labels, keyboard regressions, references/coverage, new-part picking if applicable, Sole/explode and narrow panels.

### Batch 2 final validation

PM released the synchronized assets on 2026-11-05. **Membership remains 94; no new geometry was accepted.** Plantar interossei was withheld by the anatomy gate. Engineering did not alter production files after that release. Anatomy supplied the geometry/library/marker preservation proof; Engineering checked the final asset fingerprints and exercised the actual app.

| Check | Actual final result and evidence |
| --- | --- |
| Full project `npm test` | **11 passed / 0 failed**, 1,030.7 ms runner duration. PM requested reuse of Anatomy’s already-completed run to avoid duplicate work. [Copied log](evidence/engineering/batch2/npm-test-reused.txt), [reuse proof and final input fingerprints](evidence/engineering/batch2/validation-fingerprints.json). Every test input predates that log’s creation; current catalogue/GLB hashes match Anatomy’s final export evidence. No second full-suite run was made by Engineering. |
| `npm.cmd run build -- --outDir=output/pillars/engineering/batch2-build` | **Passed** TypeScript and Vite; 1,580 modules; 26.22 s Vite duration. [Log](evidence/engineering/batch2/npm-build.txt). Existing Three chunk warning remains: 534.51 kB minified / 135.73 kB gzip. |
| Final live browser smoke, Chromium 153.0.8010.12 | **13 functional checks passed / 0 failed**, plus successful font-readiness observation; no application exceptions or request failures in the successful run. [Results and source fingerprints](evidence/engineering/batch2/smoke-results.json), [run log](evidence/engineering/batch2/smoke-run.txt). Private port 5177, fresh headless context, 1440×1000 and 390×844, DPR 1, reduced motion. |
| Teaching and coverage | EDB, AH and partial-source lumbricals match current authored data; headings appear only when populated. Text/attribute escaping and protocol filtering passed temporary browser-only metadata fixtures. No generated wiki citation and no clinical-overlay activation. |
| Retained behaviour | Interpreted dATTL and disputed retinaculum notices preserved; disputed entry stays hidden by default. Selection/Tab/eye/disclosure focus, hidden-part Focus and admission to an existing isolation pass. Sole, all three explosion modes and reassembly pass. |
| Narrow layout and external link | Inspector width 319 px with scrollWidth 319; document width 390 at viewport 390. Keyboard reaches source links. UAMS opened in a separate tab with the expected **Muscles of the Lower Limb** page title; atlas stays in Structure with no active condition. Other citation claims/reachability remain Education/PM’s source review, not a new medical validation by Engineering. |
| New-part picking | **Not applicable:** baseline comparison found zero additions. The prepared conditional check remains available; no claim is made that an unaccepted candidate was loaded or picked. |
| Scope/whitespace | Final `git diff --check -- src/main.ts tests/atlas.test.ts` passed. Own browser and server closed in the smoke script’s `finally`. No dependency, commit, push or deploy. |

The successful screenshot set was visually opened and checked: [desktop coverage](evidence/engineering/batch2/desktop-coverage.png), [desktop references](evidence/engineering/batch2/desktop-references.png), [narrow coverage](evidence/engineering/batch2/narrow-coverage.png), [narrow reference keyboard focus](evidence/engineering/batch2/narrow-references.png), and [lumbrical partial coverage](evidence/engineering/batch2/lumbrical-coverage.png). Coverage remains visually distinct from provenance, reference titles wrap, and the narrow panel shows no horizontal overflow. Existing mobile drawer focus limitations from E3 remain outside this batch.

One first browser attempt timed out at `page.goto` waiting for the browser’s full **load** event before any test ran: [retained log](evidence/engineering/batch2/smoke-navigation-timeout.txt). The harness was changed to wait for DOMContentLoaded, then the app’s real model-ready badge, with a bounded font wait. The retry completed with fonts ready and no request errors. No production patch was needed, and the timeout’s exact stalled resource was not established.

Final GLB SHA-256: `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda`. Catalogue SHA-256: `60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557`. Full source/test/style/asset fingerprints are in the linked evidence. Geometry-preservation claims rest on [Anatomy’s decoded comparison](evidence/anatomy/batch2-final-geometry-proof.json) and [marker preservation record](evidence/anatomy/batch2-marker-preservation.json), both inspected here; this pillar did not reoperate Blender or independently repeat that geometry audit.

Batch 2’s engineering slice is complete and uncommitted for PM integration. Remaining accessibility/performance audit tickets are unchanged, and no broader implementation is implied.

## Batch 3 — Search, reading, Locate and retained notes

**Complete and frozen for PM integration.** Engineering changed only `src/main.ts` plus this report and assigned evidence. Visual supplied the three scoped CSS rules; Education approved the wording. Main SHA-256 is `b074840dc1fa421aa3b6d7343fd01401eba3102cc6a8d69441a147a59c5aac44`; CSS is `a4c6f2b04fec7d324e49944dbde82efe9bb0fdb3e7795a91d77925580cf6f00d`. No further production edits are pending from this pillar.

The existing nonmodal panels now use one transition path. `/` opens anatomy before focusing Search. Structure selection opens readable details below 1000 px. Header controls identify `anatomy-panel` / `details-panel` through `aria-controls` and expose their expanded state. Only one drawer can open; covered center controls and hidden panels are inert. Opening details focuses `#detail`, and Escape closes the current drawer before the existing no-drawer clearing behavior. Help explains that order. Breakpoint changes restore a visible control or canvas when the former focus target disappears.

Locate closes narrow details and focuses the existing canvas while retaining the clinical card and overlay. The direct `#viewport > .return-to-notes` button and the header route both say **Back to clinical notes**; other header details states say **Open details / Close details**. Returning restores the clinical tab and its reading position, including after reading a structure in between. The viewport return button is hidden on desktop, when notes are cleared/reset, and while a drawer is open. Desktop Locate leaves the inspector available. No viewer, catalogue, clinical card, geometry, marker or dependency change was needed.

### Verification and evidence

[Baseline script](evidence/engineering/batch3/baseline.cjs) and [baseline observations](evidence/engineering/batch3/baseline.json) reproduced hidden Search, missing toggle ARIA state, covered opening focus, Locate leaving the model obscured, and Escape clearing the card before production edits. The 390 px obscured Locate screenshot was opened and visually inspected.

After PM's CSS-freeze signal, the final [flow script](evidence/engineering/batch3/flow.cjs) completed **38 outcomes: 37 applicable checks passed and one desktop-only scroll-overlay case was not applicable**. Browser: Chromium **153.0.8010.12**, device scale 1, reduced motion, private loopback port 5177. The final [results](evidence/engineering/batch3/final/results.json) record zero page exceptions and zero failed requests.

| Viewports | Checks actually run |
| --- | --- |
| 320 × 740, 390 × 844, 768 × 1024, 1440 × 900 | Search, pointer result selection, readable details, lateral-ankle pointer route, soleus keyboard route, Locate, viewport/header return, retained case/tab, clear/reset, logical tree disclosure/visibility focus, panel IDs/expanded states and document width |
| Narrow overlays | Tab traversal excludes the inert center; Escape restores a usable opener; Search and structure detours retain notes. Nonzero clinical reading positions **439 / 277 / 143 px** were restored exactly in the final matrix. New structures open at their heading. |
| 700/701 and 1000/1001 px, plus 320/390/768/1440 | Both breakpoint directions preserve a visible focus target, clear invalid overlays/inert state and retain the active clinical card. Body focus is explicitly rejected by this check. |
| Desktop | Inspector stays available after Locate; selection retains tree focus and the narrow return control stays hidden. |

Representative screenshots were opened and visually reviewed across all four widths: [320 px search focus](evidence/engineering/batch3/final/320-search.png), [320 px canvas/return route](evidence/engineering/batch3/final/320-soleus_strain-located.png), [390 px search focus](evidence/engineering/batch3/final/390-search.png), [390 px foot Locate](evidence/engineering/batch3/final/390-lateral_sprain-located.png), [768 px canvas focus](evidence/engineering/batch3/final/768-soleus_strain-located.png), [768 px restored reading](evidence/engineering/batch3/final/768-soleus_strain-returned.png), and [desktop Locate with notes](evidence/engineering/batch3/final/1440-soleus_strain-located.png). Search/read/canvas focus is visible; the return button is reachable and separate from model tools. No horizontal document overflow was measured.

Two demonstrated failures were corrected before freeze:

- PM's scroll concern became reproducible when the interim structure was actually scrolled: clinical notes at 439 px returned at zero. [Failure evidence](evidence/engineering/batch3/scroll-failure.txt). The implementation now records clinical scroll only while visible and restores it after showing the drawer. The independent [focused scroll proof](evidence/engineering/batch3/scroll-proof.json) passes all three narrow widths. That targeted script permits two CSS pixels of layout variation; the final full matrix uses exact equality and passed. The earlier 768 px failure was a separate harness prerequisite requiring >200 px rather than any positive scroll, corrected without a speculative product patch.
- Reviewing captured resize states exposed body focus after Chromium blurred a newly hidden control before delivering the media-query event. [Before states](evidence/engineering/batch3/resize-before.json). A small focus record now lets the breakpoint handler recover the former target, and the strengthened final test rejects BODY. The original guard only excluded hidden/inert focus and was insufficient.

One full `npm.cmd test` run passed **11/11** after CSS freeze: [test log](evidence/engineering/batch3/tests.txt). The last resize fix affected only the browser focus handler; the test imports/data/model/layout files remained unchanged, so the data tests were not duplicated. The final `npm.cmd run build -- --outDir=output/pillars/engineering/batch3-build` passed TypeScript and Vite in **5.87 s**: [build log](evidence/engineering/batch3/build.txt). The existing Three.js **534.51 kB** chunk warning remains. `git diff --check` passed. All seven final source/test/asset fingerprints were rehashed and unchanged after the browser run: [verification](evidence/engineering/batch3/final/fingerprints-verified.json).

This is a focused Chromium interaction check, not a screen-reader, physical-mobile, cross-browser or performance certification. Existing E4/E5 and other unassigned audit work remain outside this slice. Geometry/source integrity remains covered by the unchanged GLB hash `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda` and the passing project tests; no new anatomy was introduced. Owned browser/server processes closed in `finally`. Changes are uncommitted for PM; no commit, push, deployment or shared-status edit was made. Pause for PM/user review.
