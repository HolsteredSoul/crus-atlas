# Forearm contacts, missing anatomy and publication

The starting point is `f01ea2d` with the 148 selections delivered in
`28d7a22`. The [last audit](FOREARM-REPAIR-PLAN.md) found 65 remaining
muscle, nerve or vessel and bone pairs with enclosed vertices. It also
identified soft-tissue overlaps. A crossing between surfaces may be an
attachment, a shared pathway, a joint surface or a modelling defect.

## Sessions

| Owner | Assignment | Acceptance |
| --- | --- | --- |
| Lead | Integrate the repairs, review the remaining interfaces, independent source research, publication | Check the editable library, decoded GLB, clinical overlays, browser and deployed site. |
| `contract_tests` | Remaining muscle, nerve and vessel contacts with bone | Recheck the full set of bones for both crossings and enclosed vertices after correction. |
| `viewer` | Deep soft-tissue overlaps | Compare the affected interfaces before and after adjustment. Protect neighbouring bone clearance and preserve the shared extensor paths. |
| `teaching` | Alternative hand muscle and circulation sources | Verify actual coverage, reusability, side and registration requirements. |
| [Wrist source review](codex://threads/01a26ef2-8311-73e1-a7f8-e11a2568ac58) | Carpal ligaments and wrist complex | Check external geometry and footprint data for the missing carpal structures. |
| [Elbow and finger source review](codex://threads/01a26ef2-92fd-7f90-9194-714af969d8a7) | Superficial olecranon bursa and digital pulleys | Distinguish a named structure from a verified surface and identify reusable evidence. |

## Execution order

1. Preserve the starting assembly and measurements. Inspect the actual
   interfaces and source candidates in parallel.
2. Integrate local corrections, register the clinical markers and update
   affected anatomy notes. Keep the model and recovered source evidence
   distinct where redistributable geometry or alignment is missing.
3. Verify the exported meshes and the app. Record remaining limitations
   and inspect the complete outgoing history.
4. Push the tested history to `origin/master` using a fast-forward update
   and check the GitHub Pages workflow and deployed forearm.

## Integrated result · 13 December 2026

Open [Forearm](https://holsteredsoul.github.io/crus-atlas/?model=forearm),
choose **Hand**, search for **Palmar interossei** and select **Focus**.
The original little-finger muscle and two additional right-hand courses
share the existing selection. This keeps the 148 IDs and the 20 clinical
cards stable. The leg GLB and its registrations are unchanged.

| Palm | Wrist | Elbow and forearm |
| --- | --- | --- |
| ![Three palmar interossei and their metacarpals](reviews/images/blender-arm-clearance-palm.png) | ![Ulnar branches next to the retinaculum and capsule](reviews/images/blender-arm-clearance-wrist.png) | ![Ulnar muscle border and elbow from behind](reviews/images/blender-arm-clearance-forearm.png) |

These views use the editable collection, with surrounding structures hidden.

### Measured clearances

Blender 5.3 compared [the prior assembly](https://github.com/HolsteredSoul/crus-atlas/tree/28d7a22)
and the new library in the assembled pose. Each count uses evaluated
loop triangles and counts each unordered pair once. A crossing means
that two surfaces intersect in this static pose. Some structures share
attachments or pass through one another. Counts measure geometry only.

| Screen | Previous library | New library |
| --- | ---: | ---: |
| Distinct pairs involving at least one bone with crossing surfaces | 297 | 0 |
| Crossing triangle pairs involving bone | 17,464 | 0 |
| Muscle, vessel or nerve selections with vertices inside bone, counted by selection and bone | 65 | 0 |
| Distinct muscle pairs with crossing surfaces | 86 | 69 |
| Muscle versus muscle triangle pairs | 20,061 | 14,223 |
| All distinct soft-tissue pairs with crossings, including muscles | 763 | 735 |
| All soft-tissue triangle pairs | 109,474 | 112,385 |

- The [repair record](../assets/review/forearm-repairs.json) separates
  successive operations. The 26 further soft-tissue corrections include
  the new courses. The 28 opposing bone interfaces required adjustments
  to 27 carpal, metacarpal and digital bones, at most 0.714 mm. A further
  42 sheets, capsules, ligaments and other supports needed local clearance.
  Vertex movements are per step, in millimetres. They cannot measure
  anatomical error in the absence of an independently registered specimen.
- The 24 targeted muscle interfaces had 7,399 triangle crossings after the
  bone corrections. The dedicated muscle pass left 1,009 and the final
  decoded GLB has 1,023 after the surrounding layers were fitted. All 24
  improved and 15 cleared, including the two ulnar carpi muscles and the
  long radial wrist extensor against the short thumb extensor. The long
  finger flexors still cross near the splits and the index extensor
  overlaps the common expansion. See the [finger tendon review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11558498/)
  and [elbow attachments](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-upper-limb/).
- The [audit](../assets/review/forearm-accuracy.json) tests all 3,975
  pairings that involve a bone in both representations. The editable
  three-ray screen checks every other selection against each closed bone
  for enclosed vertices deeper than 0.01 mm. The separate decoded check
  found no crossing triangles against bone. The eight wrist attachment
  distances range from 0.044 to 0.064 mm. The 45 reviewed neighbouring
  pairs are clear in both representations.
- Fitting one nerve segment alone separated it from its branches. The
  accepted fit moves the adjoining branch ends together. The sampled
  gaps to the ulnar trunk, deep branch and digital nerves in the decoded
  GLB are 0.0003, 0.0011 and 0.0137 mm. These approximate junctions do
  not establish the exact nerve division. Some changes are substantial,
  particularly the thin ulnar edge of extensor carpi ulnaris (9.62 mm),
  broad wrist capsule (7.01 mm) and deep ulnar branch (7.07 mm).
- The largest increases in soft-tissue triangle counts include fibrous
  finger sheaths against palmar fascia and finger capsules against dorsal
  fascia. Some grouped muscle heads and branches still overlap each
  other. The sole newly intersecting selection pair is the broad wrist
  capsule and radioscaphocapitate ligament, 20 triangle pairs, with a
  maximum sampled penetration of 0.209 mm. Moving the ligament clear
  introduced other crossings. This interface remains unresolved.
  No claim of normal tendon glide, physiological clearance, validated
  attachment sites or clinical accuracy is made.

### Alternative sources checked

The source reviews used the pre-repair hand for screening. Distances
describe those fits and must be checked again against the delivered model.

| Missing structure | Actual source evidence | Decision |
| --- | --- | --- |
| Index and ring palmar interossei | [BodyParts3D 4.3 FJ1511](reviews/FOREARM-HAND-SOURCES.md), fitted using 13 bones. [Independent hand data](https://zenodo.org/records/3685622) include attachment surfaces and centroids. | Two courses added. The separate attachment data are useful for comparison. In the decoded hand, each course lies within 0.4 mm of its own metacarpal and proximal phalanx on the expected side. |
| Pisohamate and pisometacarpal ligaments | [Giovanni Chiodi, MSK Atlas](https://www.mskatlas.com/en/modelli/polso-dito-3d), meshes `pisham` and `pismc`. Two closed reconstructions with 2,072 and 3,416 triangles. | Fitting eight wrist bones left sampled penetrations of 0.308 and 0.320 mm. The former also crossed the ulnar wrist flexor. Check [attachment variation](https://pubmed.ncbi.nlm.nih.gov/9708372/) before adapting them. |
| Scapholunate ligament and triangular fibrocartilage complex | MSK Atlas `lsl` and `tfcc` have 175 and 263 non-manifold edges. The latter has 17 components. [MRI footprints](https://pmc.ncbi.nlm.nih.gov/articles/PMC8604338/) provide a second check for the dorsal scapholunate attachment. | No validated whole complex. Open3D meshes 284 and 132 give a disc and dorsal band, but the trial fit penetrated radius and ulna by up to 0.807 and 0.618 mm. |
| Superficial olecranon bursa | [Open3DModel upper limb](https://ana3d.app/en/atlas/o3d-upper-limb/) includes the subcutaneous bursa as a distinct 180-triangle surface in the [native library](https://caskanatomy.info/open3dmodelfiles/upper-limb/upper-limb-blender.zip). | Direct placement crossed triceps by up to 0.463 mm. Keep the existing clinical card's regional marker. The visible subtendinous bursa is distinct. |
| A1 pulley and digital synovial sheaths | The [upper limb archive](https://caskanatomy.info/open3dmodelfiles/upper-limb/upper-limb-glb.zip) has five annular bands on each of digits 2–5 and four digital synovial sleeves. | The proximal band of digit 3 entered the third metacarpal by 4.21 mm and crossed both flexors in the baseline pose. Retain the proxy marker. |
| Palmaris brevis, sesamoids, deep arches and distal nerves | [Hand review](reviews/FOREARM-HAND-SOURCES.md) covers Open3D, Physiome and additional BodyParts3D meshes. | Some are usable research candidates. Registration, continuity and licence questions remain. No free-standing generic forms added. |

The [MSK Atlas credits](https://www.mskatlas.com/en/) list CC BY-SA
2.1 Japan. The decoded wrist data have SHA-256
`c20a4d1f0a8a3dee4868c26e6a359c97fc28f060c0d5f870e2a0d96e24e8ebdf`.
The Open3D Project credits Jan Kooloos, Marco DeRuiter, Denise Arnold,
George Maat, Eungyeol Lee and Daniël Jansma. The downloaded native file
has SHA-256 `e3cbc0489dfbb84813cfc9c42144c760bc3f2f12e0fba0a9a5c92eb6230980c3`.
The published attribution covers the July 2025 release. The precise
terms for the October 2026 archive still need confirmation. These
external wrist and elbow assets are excluded from the distribution.

### Reproduction and verification

Follow the [forearm build and review commands](../README.md#right-forearm).
The [audit script](../scripts/audit-forearm.py) compares source polygons,
tests the post-compression mesh and checks every registered marker.
Blender reopened 148 selections. Re-registration of the 21 markers left a
maximum decoded surface distance of 0.00274 mm. All 19 automated tests
passed. The default Vite build and the Pages build passed with the
existing Three.js chunk warning. Chromium 153 verified the 20 forearm
cards, hand selection, isolation, layer controls, region presets, mobile
locate and return, and switching back to the leg. Mobile checks used
a simulated viewport. Independent anatomical review is still needed.
