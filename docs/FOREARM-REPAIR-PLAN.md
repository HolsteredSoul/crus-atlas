# Right forearm correction and expansion

This records the assembly at `28d7a22`. See the [subsequent contact audit
and source review](FOREARM-OVERLAP-PLAN.md) for the current measurements.

The [first review](reviews/FOREARM-ACCURACY.md) and commit `52445af` define
the baseline. Retain the 54 original selections and the independent leg.
The goal is to correct the documented defects and add the omitted anatomy
that can be identified in the pinned right-side source.

## Sessions and responsibilities

| Session | Owner | Check before handoff |
| --- | --- | --- |
| Integration and geometry | Project lead | Inspect source wrist sheets and digital extensor paths, repair identifiable errors, preserve provenance and assemble the collection. |
| Muscle and bone contacts | `contract_tests` | Locate the reported penetrations on the real bone surfaces. Test local corrections to the ulnar wrist muscles and finger tendons. |
| Nerves and circulation | `teaching` | Check branches, pose and extent. Supply unique source bindings, teaching notes and references. |
| Hand, sheaths and joints | `viewer` | Check intrinsic muscles, wrist sheaths, fascia and joint supports. Supply distinct evaluated sources, notes and references. |
| [Independent anatomy review](codex://threads/01a26ed4-2bda-7ea1-b372-3684daee981a) | Attachment reviewer | Check proposed wrist and finger targets, anatomical variants and limits against published anatomy. |
| [Independent integration review](codex://threads/01a26ed4-4ada-7203-bd99-da1b3c7cfe8a) | Atlas reviewer | Identify risks in the loader, layer controls, cards and automated checks. |

## Order and acceptance

1. Measure the original surfaces and inspect the source before editing. Keep
   the resting pose, tissue colours, stable IDs, credits and leg files intact.
2. Check each correction against named anatomical landmarks. Distinguish
   edited surfaces and reconstructed paths from unmodified source geometry.
   Document uncertain footprints and exclude unsupported structures.
3. Integrate the new groups, update affected cards and register the clinical
   markers on the revised model. Check visibility, search and selection.
4. Rebuild the editable library and GLB. Compare the result to the source and
   original measurements. Verify in Blender and the browser, run the tests
   and production builds, and record residual issues before user review.

## Results on 13 December 2026

All five supporting sessions completed. The two reviewers checked the
source and proposed interfaces independently. The lead integrated the
changes, repeated the measurements on the complete assembly and checked
the delivered files. This was a technical and literature review. Independent
clinical validation remains open.

### What changed

The [forearm GLB](../public/models/right-forearm.glb) and
[editable collection](../assets/generated/right-forearm.blend) have **148
selections** from 166 right-side source objects. All 54 earlier IDs remain.
Of the 94 additions, 38 cover nerves and circulation and 56 cover the hand,
elbow and supporting tissues. The same plane crops all 12 structures that
cross the upper limit. The [manifest](../public/models/forearm-manifest.json)
records 228,967 polygons before triangulation.

| Region | What to inspect | Verification |
| --- | --- | --- |
| [Elbow and forearm](reviews/images/blender-arm-repair-elbow.png) | The ulnar wrist muscles, triceps and anconeus follow the bone surfaces. Compare the ulnar nerve with the medial elbow. | The [contact review](reviews/FOREARM-CONTACTS.md) gives measurements for the first 14 selections. The largest displacements were 13.34 mm at the ulnar wrist extensor and 11.77 mm at triceps. These are interpreted routes around the bone. |
| [Wrist](reviews/images/blender-arm-repair-wrist.png) | The transverse roof bridges the scaphoid tubercle and pisiform proximally, and the trapezial ridge and hamate hook distally. The dorsal band reaches the distal radius, ulnar styloid region, triquetrum and pisiform. | The original two sheets shared a seam. Their refitted surfaces no longer intersect. All eight sampled distances are ≤0.055 mm. Compare the [four palmar sites](https://pubmed.ncbi.nlm.nih.gov/23537443/) and [dorsal attachment study](https://pubmed.ncbi.nlm.nih.gov/4013652/). Footprint area and the fine partitions remain unverified. |
| [Digital extensors](reviews/images/blender-arm-repair-extensors.png) | Common extensor central slips approach each middle phalanx. The little-finger extensor joins the shared surface near the knuckle. Extensor indicis retains the index terminal course. | For digits 3–5, the [reconstruction](../scripts/forearm_repairs.py) uses sections of the original index tendon, fitted in each finger’s own shaft frame as paired bands and a single terminal path. Distances to the dorsal distal bases for digits 2–5 are 0.138, 0.269, 0.460 and 0.208 mm. The bands overlap at the joins. Individual hood fibres remain incomplete. See the [AO Foundation anatomy guide](https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/further-reading/hand-extensor-tendon-mechanism). |
| Nerves and vessels | Use Solo on Nerves or Vessels. Carpal tunnel and pronator syndrome now identify the median nerve. Cubital and radial tunnel use the ulnar nerve and deep radial branch respectively. | [Carpal tunnel view](reviews/images/forearm-median-nerve.png). The source ulnar trunk ends above the wrist. Distal branches have separate selections. A coincident 288-face digital branch was removed. One interosseous artery has a disputed course and starts hidden. |
| Hand and coverings | Use Solo on Muscles → Hand for ten intrinsic muscle selections. Enable the fascia, sheaths and capsules to see them. | Four lumbrical and four dorsal interosseous courses were identified, plus a partial palmar interosseous group. The model has six dorsal wrist sheath groups and five other sheath selections. Two isolated triangles were removed from the long radial wrist extensor and adductor pollicis. |

### Checks on the delivered files

- The [contact measurements](../assets/review/forearm-repairs.json) cover
  13 muscle and six neurovascular selections. The five muscles added to
  the initial contact review were extensor digitorum, extensor indicis,
  supinator and the long thumb abductor and extensor. The 19 selections
  had 5,978 intersecting triangle pairs with bones before correction.
  Local fitting moved 12,066 vertices. The wrist sheets and tendon transfers
  were measured separately.
- The [assembly audit](../assets/review/forearm-accuracy.json) compares the
  saved polygon coordinates with the pinned Z-Anatomy source and checks the
  crop and declared edits. It also decodes the final GLB. The 19 corrections
  and both wrist bands had zero triangle intersections with the 30 bones
  in both the editable and decoded representations. An initial compression
  check found four residual triangle pairs at the ulna. A 0.025 mm local
  allowance resolved them. The maximum distance from the [21 marker centres](../assets/review/forearm-clinical-registration.json)
  to their decoded target surfaces was 0.00274 mm. Distances assess the fit
  to this atlas, without measuring accuracy against an individual.
- Blender 5.3 reopened 148 objects. All 17 automated tests passed.
  TypeScript and Vite built at the relative and `/crus-atlas/` bases.
  The existing Three.js chunk size warning remains. Chromium 153 checks
  included search, Solo, isolate, focus, reset, elbow, wrist and hand views,
  [all 20 clinical cards](reviews/images/forearm-clinical-grid.png),
  [mobile Locate and return](reviews/images/forearm-clinical-mobile.png)
  at 390 × 844, and switching back to the leg. No local response failures
  or page errors were recorded. No physical-device performance test was run.

### Remaining limits

- Elsewhere the three-ray screen still finds enclosed vertices in 65
  muscle, nerve or vessel and bone pairs. The deepest sampled point was
  0.764 mm in the short thumb abductor at the trapezium. The screen tests
  vertices against closed bones. It cannot establish anatomical clearance.
  Some soft-tissue overlaps increased during the bone corrections, including
  the two ulnar wrist muscles and the index extensor contributions. See
  [the contact review](reviews/FOREARM-CONTACTS.md) for examples.
- Of 31 omitted objects sampled in the first review, 28 now have selections.
  The scapholunate, pisohamate and pisometacarpal candidates were six-face
  blocks. They lacked usable anatomical surfaces. The wrist ligament
  complex, two palmar interosseous courses, palmaris brevis, a verified
  A1 pulley, the superficial olecranon bursa, complete deep vascular arches
  and some distal nerve and vessel connections remain incomplete or absent.
  Some thumb muscle attachment surfaces stop short. The FCR insertion on
  metacarpal 2 was retained without inventing a variable slip to metacarpal
  3. See the [anatomical study](https://pmc.ncbi.nlm.nih.gov/articles/PMC9870792/).
- Both the [soft tissue](../src/forearm-soft.ts) and [neurovascular](../src/forearm-neurovascular.ts)
  catalogues state source-specific limits. The model supports regional
  orientation. It cannot demonstrate physiological tendon glide, exact nerve
  compression, vessel patency or patient anatomy. [Rebuild instructions](../README.md#right-forearm).
