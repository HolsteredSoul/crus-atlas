# Batch 2 — teaching, coverage and source-detail review

2026-11-05, shared checkout at HEAD `4b91cf2`. Changes remain local and uncommitted.
The bounded batch passed integrated verification and is ready for user review.

## Delivered scope

- Abductor hallucis and extensor digitorum brevis now have structure-specific
  explanations of location, attachments and function, with named anatomy references.
- Lumbrical teaching distinguishes the typical group from the single source course
  represented. Its display name explicitly says **partial source**; connectivity is
  not presented as proof of a particular muscle's identity.
- The inspector separates **Model coverage**, source provenance and **Anatomy
  references**. New text and links are escaped, only explicit HTTPS teaching links
  render, optional empty sections are omitted, and long references wrap on narrow
  screens. Styling reuses the existing palette and visible focus treatment.
- Catalogue-to-GLB checks cover teaching metadata, optional coverage and reference
  integrity. Accepted first-batch keyboard and Focus/visibility fixes are retained.

Education owns the catalogue, Engineering owns rendering/tests, Visual owns CSS,
and Anatomy owns source review and asset synchronization. PM reviewed their work,
resolved the metadata dependency, froze content before export, withheld geometry
that failed its gate, and performs independent integrated acceptance.

## Source review and withheld addition

PM checked the teaching against the linked Texas Tech, UAMS, Loyola and primary
lumbrical-insertion sources, including the EDB/EHB naming distinction. These sources
support typical-anatomy explanations; they do not independently validate source-mesh
attachment boundaries. The 91 other catalogue entries remain unchanged from the
pre-batch snapshot.

Plantar interossei was **not added**. The source group has three connected components,
but source-preserving contact sections show terminal muscle surfaces enclosed by
the proximal phalanges of toes 3 and 5. Maximum sampled depths at those interfaces
were 3.223 mm and 1.607 mm in nominal atlas coordinates. PM inspected both section
figures and reviewed the numerical contact report. Schematic-guide intersections
are separately identified and are not anatomical-fascia collisions.

The model remains at 94 entries and 20 clinical cards. The failed candidate and
partial lumbrical coverage are recorded in `assets/unresolved.json`. A future
plantar-interossei addition needs source-specific distal-attachment evidence and
reviewed corrected or alternative registered geometry; no guessed clipping or
repositioning was accepted. See [Anatomy report](anatomy.md),
[contact audit](evidence/anatomy/batch2-interface-audit.json),
[toe 3 sections](evidence/anatomy/batch2-interface-toe_3_proximal.png) and
[toe 5 sections](evidence/anatomy/batch2-interface-toe_5_proximal.png).

## Integration and verification

Asset synchronization is complete. The GLB changed only three node metadata
records. Its entire binary payload and all JSON outside node extras are unchanged.
The editable collection was saved and loaded in a fresh background Blender process;
all 94 native geometry/colour/transform/source signatures and visibility flags match
the baseline, and saved metadata matches the catalogue. The manifest and partition
audit are byte-identical. All 25 marker records and clinical text are unchanged;
only the foot-registration audit's GLB checksum was updated, after proof of
unchanged geometry and reproduced registration.

PM independently ran [preservation acceptance](evidence/pm/batch2-contract.cjs):
94 original parts retained, no additions, identical binary payloads, compressed
primitives/accessors and transform chains, unchanged markers/clinical data and
matching registration checksum. [Results](evidence/pm/batch2-contract.json).

PM's separate local Chromium run passed **eight browser cases**: all three revised
entries' live teaching/coverage/reference rendering and keyboard selection, omitted
empty sections on an ordinary entry, and long-note layout at 1440, 1366, 390 and
320 px. No page exceptions occurred. Both the desktop and 320 px captures were
opened and visually inspected. The run used spare port 5188 after an initial
attempt found PM's usual 5178 occupied; the existing process was left untouched.
See [browser results](evidence/pm/batch2-browser.json),
[desktop capture](evidence/pm/batch2-coverage-1440.png) and
[narrow capture](evidence/pm/batch2-coverage-320.png). A transient model-loaded toast
is visible in these captures; the coverage content remains unobstructed.

Anatomy's final **11/11 project tests passed**. Engineering verified that the log
postdates the final inputs and reused that result; PM independently rehashed all
15 recorded inputs and found no drift. The production TypeScript/Vite build passed
with its existing Three.js chunk-size warning. See
[test log](evidence/engineering/batch2/npm-test-reused.txt),
[test fingerprints](evidence/engineering/batch2/validation-fingerprints.json) and
[build log](evidence/engineering/batch2/npm-build.txt).

Engineering's **13 functional browser checks passed**, including safe rendering,
all three teaching cards, omitted optional sections, preserved uncertainty labels,
keyboard focus, isolation/Focus behavior, Sole and all explosion modes. Its first
attempt timed out on the full page load event; the retained rerun waits for DOM
and the explicit model-ready state, with a bounded font wait. No application code
was changed for that harness adjustment. No new-part picking result is claimed:
the proposed source addition was withheld.
See [engineering browser results](evidence/engineering/batch2/smoke-results.json).

Visual completed **12 final cases** across 1440/1366/390/320 px with no horizontal
overflow or browser errors, wrapping citations and visible keyboard focus. PM also
opened the final desktop EDB and 320 px lumbrical reference-focus captures and
rehashed all 11 recorded visual inputs without drift. See
[visual results](evidence/visual/batch2-final/verification-summary.json).

Education completed the actual teaching journey for all three records and clicked
all eight citations. Each preserved the original selection and Structure tab,
with no unintended clinical navigation. Seven clicks opened readable sources
(five distinct destinations); the NCBI Bookshelf destination presented a browser
verification challenge, so access to that article was not confirmed in this run.
No challenge was bypassed. AH teaching also has readable UAMS and Loyola sources;
the app's link behavior passed. See
[education results](evidence/education/batch2-final-results.json).

Final GLB SHA-256: `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda`.
Editable collection SHA-256:
`dddf8ee8296e80fb1c85aaeb4b06de8c4f98dc82a0b87a460bfca59f2d3b43e1`.

The production changes are limited to the three teaching records/schema, inspector
rendering/styles, integrity checks, unresolved records and synchronized generated
metadata. No dependency, clinical content, hosting or deployment change is included.
Local browser evidence does not establish full accessibility conformance,
representative-device performance or independent clinical/anatomical validation.

## Publication

The user authorized commit/push on 2026-11-05. Implementation and evidence were
committed as `b25b445`, followed by status commit `313b366`, and pushed to
`origin/master`. The existing [Pages workflow](https://github.com/HolsteredSoul/crus-atlas/actions/runs/42041173657)
completed successfully. PM then opened the published atlas in fresh Chromium,
verified the partial-source lumbrical title, coverage and three reference links,
and fetched the live GLB: its SHA-256 matches the accepted asset exactly.
No application page errors occurred. [Published verification](evidence/pm/published-batch2.json)
and [viewed screenshot](evidence/pm/published-batch2.png).
