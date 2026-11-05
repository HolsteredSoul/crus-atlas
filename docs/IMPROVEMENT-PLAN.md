# CRUS improvement programme

## Direction

User request, 2026-11-05: establish individual project sessions to make the atlas
beautiful, educational and accurate, with more useful detail. Blender is available.
This chat is the project manager; four dedicated pillar chats own investigation
and delivery within their assigned scope.

For CRUS, the four pillars are visual experience, learning experience, anatomical
accuracy and depth, and engineering quality. These are project-specific workstreams,
not a claim that app development has one universal four-pillar framework.

## Baseline

- Clean checkout at `4b91cf2` at kickoff; latest application change `09e7161`.
- 94 selectable entries and 20 clinical cards; nine tests are defined. Previous
  checks are historical evidence until repeated in this programme.
- Source-derived anatomy, six fascia sheets and four separate schematic guides.
- Several intrinsic-foot and bone entries still share generic teaching text.
- Known gaps include distal interosseous ligament, tibiospring receiving surface,
  plantar distal branching and disputed retinaculum identity. The dATTL partition
  remains interpreted. Their evidence requirements remain in force.
- Blender 5.2.1 LTS responds to MCP. At kickoff its unsaved active scene contains
  only Cube, Camera and Light. The installed add-on is older than the server;
  scene inspection works through compatibility support. Do not update/restart it
  as incidental project work.

## Pillar ownership and first deliverables

| Pillar | Outcome | Kickoff deliverable | Likely implementation area, allocated later |
| --- | --- | --- | --- |
| Visual design and usability | A coherent, readable atlas with anatomy as the visual focus | Live browser review, desktop/narrow-screen evidence, visual direction and one precise first ticket | `src/style.css`, interface layout and renderer presentation |
| Education and discovery | Learners understand location, relationships and function, rather than only names | Learning-journey audit, sourced sample expansions for three thin structure entries, first teaching ticket | `src/catalogue.ts`, detail presentation, guided exploration |
| Anatomy accuracy and detail | Every addition has credible identity, placement and provenance | Blender/source inventory, claim-to-source review, ranked feasible additions and one evidence-backed candidate | Source collections, supplement registry, geometry/marker pipeline and clinical review |
| Engineering and accessibility | Reliable interaction, keyboard access and measured performance | Fresh tests/build, focused browser/accessibility checks, reproducible defects and first fix ticket | `src/main.ts`, `src/viewer.ts`, `src/model.ts`, tests and lifecycle |

Reports go to `docs/pillars/visual.md`, `education.md`, `anatomy.md` and
`engineering.md`. Each chat owns only its report and its own evidence subfolder
under `docs/pillars/evidence/` during kickoff. Session IDs are recorded below.

## Kickoff assignment

Complete a bounded evidence-based audit now, with 5–8 prioritized tickets and a
fully specified first implementation ticket. Each ticket states the user problem,
observed evidence, intended change, files, dependencies, S/M/L effort, acceptance
criteria and verification. Distinguish observations from proposals. Include a
concrete artifact: screenshots, revised teaching copy, an anatomy evidence matrix,
or reproducible checks, as appropriate. Do not stop at generic advice.

The shared checkout's application code and model assets are read-only during this
kickoff. This lets the manager allocate overlapping files after reviewing the four
reports. No automatic implementation of the full backlog follows from its listing.
Do not commit, push, deploy, change branches or add dependencies during kickoff.
Do not modify other pillar reports, PROJECT.md, memory or this plan; the manager
owns shared status. Use a private browser tab/session and a distinct local port
if a server is needed. Do not stop another chat's process.

The anatomy chat exclusively operates live Blender during kickoff. It may inspect
the source and append a review collection in a separate review scene while
preserving existing scenes and unsaved work. Do not overwrite assets or export a
replacement GLB. Other pillars use existing renders and record requested views in
their reports. Preserve source/generated/authored separation and the collection
library workflow; avoid the documented Blender scene-library copy crash.

Each session reports through its assigned document and final reply. The manager
actively monitors all four using chat status tools, reviews their evidence, resolves
blockers and assigns bounded follow-up work. On 2026-11-05 the user explicitly
authorized sharing the live-browser solution and directing the chats. The working
local runtime is documented in `docs/pillars/BROWSER-WORKFLOW.md` and was sent to
all four sessions. The manager owns cross-pillar integration and verification;
creating the chats alone does not complete that responsibility.

## Sequencing

1. **Evidence and direction:** four kickoff reports, sources, baseline checks and
   first tickets. Complete; see roster and reports.
2. **First integrated improvement:** manager selects a cohesive small batch, assigns
   exclusive file ownership and integrates shared interface/schema work. Prioritize
   clearer structure teaching, readable presentation and observed interaction bugs.
3. **Anatomical depth:** accept individual additions only after licensed source,
   identity, registration, attachment and visual review. Rebuild and verify affected
   metadata, partitions and markers together.
4. **Acceptance:** inspect the actual app, run relevant tests/build, record remaining
   uncertainty and deliver for user review. User visual acceptance and independent
   clinical validation are separate from software checks.

## Acceptance gates

- **Beauty:** compare real desktop and narrow-screen views; preserve selection,
  tissue differentiation, legibility, focus indication and unobstructed controls.
- **Education:** explicit learning outcomes, accurate structure-specific content,
  reachable sources and clear distinction between normal anatomy and illustrations.
- **Accuracy:** retain stable IDs, laterality, registration, licensing, source tissue
  boundaries and honest uncertainty. No primitive or generated anatomical filler;
  no guessed ligament footprints. Extra polygons alone are not extra accuracy.
- **Engineering:** tests/build pass, targeted user flows work, errors are recoverable,
  keyboard paths are checked and performance claims name device and measurement.
- **Scope:** retain the static app; no backend, patient data, diagnosis, treatment
  protocols, surgical planning or unsupported claims of clinical validation.

## Session roster

Manager: `01a1abb4-3409-7530-88e5-c9aef383b10f` (host `local`).
All four sessions were confirmed active on 2026-11-05. Host: `local`.

| Session | Chat ID | Report |
| --- | --- | --- |
| Visual Design & Usability | `01a1abb9-43a7-7ee3-8e88-9c134f395e47` | `docs/pillars/visual.md` |
| Education & Discovery | `01a1abba-6511-7420-9bcd-0dc7b1b6a984` | `docs/pillars/education.md` |
| Anatomy Accuracy & Detail | `01a1abbb-caac-7e33-8f7c-dc72f8ad1197` | `docs/pillars/anatomy.md` |
| Engineering & Accessibility | `01a1abbc-40ed-74a3-815a-07372aebb44a` | `docs/pillars/engineering.md` |

All four reports are complete. Visual and engineering also delivered the bounded
first implementation batch below; PM's independent acceptance is recorded in
`docs/pillars/PM-ACCEPTANCE.md`.

## Current PM assignments

The manager reviewed live evidence and dispatched the first implementation batch
on 2026-11-05. These narrow assignments supersede kickoff read-only for the named
owners/files only; other backlog items remain proposals.

| Owner | Assignment | Exclusive production files | Completion gate |
| --- | --- | --- | --- |
| Visual | Mobile Explode controls reflow | `src/style.css` | No page overflow at 320/375/390 px; full mode labels; controls work; desktop unchanged |
| Engineering | Preserve tree keyboard focus and synchronize hidden-part focus visibility | `src/main.ts`, `src/viewer.ts` if needed | Reproductions pass, focus remains usable, list/count match visible anatomy |
| Education | Finish three sourced rewrites and resumed live journey | None yet | Sources, actual modeled coverage and GLB teaching-metadata dependency identified |
| Anatomy | Finish evidence review and strongest addition candidate | None yet | Identity, registration, attachments, contact screen and uncertainty documented |

Manager owns integration, cross-pillar dependencies and final acceptance. V01,
E1 and E2 passed diff review, 12 engineering browser regressions, eight independent
PM browser cases, nine project tests and the production build. The current batch
is ready for user review and remains uncommitted. Existing chunk-size warning,
24 px mobile dock-height tradeoff and remaining audit issues are documented.

Next priority is coordinated EDU-01/A1 content and coverage work, including explicit
metadata synchronization; then A2's plantar-interossei integration review. New
geometry has not been accepted into the app. See the PM acceptance note for gates.

## Batch 2 — teaching, coverage and verified detail

The user authorized continuing on 2026-11-05. Preserve the accepted first batch.
Baseline assets/source are copied to ignored
`output/pillars/batch2-baseline-20261105/` with SHA-256 records before any batch-2
production edits. Current membership is 94; one accepted addition would make 95.

| Owner | Exclusive production files | Bounded assignment |
| --- | --- | --- |
| Education | `src/catalogue.ts` | AH/EDB teaching copy and references; lumbrical partial-source disclosure; two optional teaching fields; ingest equivalent supplement fields |
| Anatomy | `assets/supplements.json`, `assets/unresolved.json`, generated GLB/manifest/partition audit/collection library and foot registration audit; existing Blender export scripts only if required | Review six plantar-interossei interfaces and local collisions; integrate only if evidence gates pass; synchronize all final metadata while preserving original anatomy/markers |
| Engineering | `src/main.ts`, `tests/atlas.test.ts` | Render teaching references and source coverage safely; meaningful metadata/reference checks; browser behavior and final tests/build |
| Visual | `src/style.css` | Readable compact references/coverage presentation, with desktop/narrow evidence and existing controls preserved |
| PM | Shared docs/status, acceptance evidence | Review sourcing/geometry gates; freeze content before export; direct sequencing; independent integrated verification |

Shared interface contract: `Part.teachingReferences?: {title:string;url:string}[]`
distinguishes teaching evidence from geometry provenance, and `Part.coverage?:string`
distinguishes actual modeled coverage from normal-anatomy teaching. Engineering uses
`.anatomy-references` with existing `.sources`, and `.coverage-note` for a visible
"Model coverage" note near the description. These optional fields avoid presenting
typical anatomy as proof of model completeness. No general content framework.

Education authors AH/EDB and lumbrical text; Anatomy authors the candidate supplement
using the same fields and documents its primary sources. Preserve the interpreted
dATTL and disputed-retinaculum labels and all existing gap dispositions.

Anatomy first performs the candidate gate and source-preservation preparation.
Production export waits until PM confirms catalogue/content is frozen. Because an
actual source addition is in scope, prefer one coordinated existing-pipeline rebuild
and synchronized collection library, with exact original-mesh comparisons. If the
candidate fails, deliver the useful teaching/coverage changes with a metadata-only
path that proves unchanged geometry; do not add filler or rebuild blindly.

Done: reviewed teaching and coverage in the actual app; reachable sources; accepted
new detail only with documented identity/placement/attachment/contact evidence;
all original geometry and marker positions preserved; source attribution intact;
tests/build and browser checks passed. No deploy, push, branch change or dependency
installation is included. Finish this batch and pause for review.

### Batch 2 integration decision

PM accepted and froze the three teaching records and the optional coverage/reference
schema. The plantar-interossei candidate is **withheld**: source-preserving section
review found terminal source muscle surfaces enclosed by proximal-phalangeal bone
at toes 3 and 5 (sampled interior depths 3.223 mm and 1.607 mm). Gross identity and
course do not establish acceptable distal attachments. Six bony contact interfaces
and intersections with two schematic guides are recorded separately in the anatomy
report; guide intersections are not anatomical-fascia collisions.

Release is therefore metadata-only with the existing 94 entries. No replacement
candidate or guessed geometry is introduced in this batch. Anatomy synchronizes
the GLB and editable collection teaching metadata, proving unchanged binary mesh
payloads, transforms, source geometry and clinical markers. Final browser checks
resume only after that synchronization. The failed candidate remains documented
in the gap ledger with its evidence and revival requirements.

### Batch 2 completion

All four assigned slices completed. PM reviewed final code, source evidence and
screenshots and independently verified unchanged geometry/markers plus eight live
browser cases. The project suite passed 11 tests; the production build, 13
engineering browser checks, 12 visual layout cases and Education's three-card
journey passed. One NCBI Bookshelf destination displayed an access challenge;
seven of eight citation clicks opened readable pages. See
`docs/pillars/BATCH2-ACCEPTANCE.md` for exact evidence and limits.

The batch remains local and uncommitted. Pause for user review; no further
candidate review, content expansion, deployment or backlog work is authorized by
this completion note alone.

## Batch 3 — mobile learning flow and next-source feasibility

The user authorized publication and continued workflows on 2026-11-05. Completed
batches 1/2 were committed in `b25b445`, with status commit `313b366`, and pushed to
`origin/master`. PM monitors the existing Pages workflow; the new work below is a
separate bounded batch with production anatomy/content frozen.

| Owner | Exclusive files | Assignment and gate |
| --- | --- | --- |
| Engineering | `src/main.ts`; `src/viewer.ts` only if PM confirms a necessary focus integration | E3/V02: Search opens its hidden panel; visible focus and expanded/controls semantics; predictable Escape; Locate exposes the model and returns to retained notes; keyboard/pointer and breakpoint regressions |
| Visual | `src/style.css` | Support the agreed panel flow and visible Search focus; preserve desktop and Explode layouts; compare 320/390/768/1440 px |
| Education | Own report/evidence only | Approve learner-facing labels and sequence, then independently verify foot/calf search/read/Locate/return with context retained |
| Anatomy | Own report/evidence only | Read-only feasibility review of pinned medial/lateral flexor-hallucis-brevis heads, registered course/attachments and local contact evidence; no production addition or repair |
| PM | Shared docs and acceptance evidence | Monitor chats and deployment, coordinate interface decisions, inspect changes and independently verify the integrated result |

Keep the existing nonmodal panel structure unless evidence requires a more complex
design. A hidden/occluded panel must not retain invisible keyboard stops. Narrow
overlays must not overlap one another. Explicit Locate closes the overlay and
focuses the visible model while retaining its card; reopening notes preserves
context. Desktop detail panels remain available. Existing source/uncertainty labels,
all 94 model entries, 25 markers and 20 clinical cards are unchanged.

No new dependency, full dock redesign, unrelated accessibility/lifecycle repair,
candidate cascade or anatomy export is included. Engineering owns final tests/build
after production changes freeze. PM owns Git and publication; workers must not
commit or push. Complete and verify this batch, then pause for review.

Batch 3 passed integration: 37 Engineering browser checks, 14 independent PM
cases, 11 project tests and the production build. Education passed six journeys,
nine content/coverage samples and seven resize transitions; Visual passed eight
journeys plus eight targeted final resize/focus checks. Two observed hidden-scroll
and breakpoint-focus failures were fixed and rechecked before acceptance. FHB
remains withheld after source review; all production anatomy/content is unchanged.
See `docs/pillars/BATCH3-ACCEPTANCE.md`. PM committed/pushed the completed batch as
`c1dd0e6`, verified successful Pages build/deploy and exercised the public mobile
flow. The live model checksum is unchanged. All four chats are finished and
paused for user review; no further batch is automatically started.
