# Anatomical accuracy and detail — kickoff audit

2026-11-05 · CRUS · baseline `4b91cf2` / latest application commit `09e7161`

**Current Batch 3 result:** withhold the two pinned flexor-hallucis-brevis heads from integration. Their right-foot identity and atlas registration are supported, but the lateral head has unresolved FHL/lumbrical intersections and the pair does not establish complete origin or tendon/attachment coverage. The read-only review below preserves all production anatomy, teaching/clinical data and the prior plantar-interossei rejection. Batch 2 metadata synchronization remains complete; the kickoff recommendations remain historical review proposals, not acceptance of an addition.

**Kickoff recommendation:** correct lumbrical coverage disclosure, then take the existing plantar-interossei source mesh through bounded integration review. Quadratus plantae needed overlap review. None of the previously rejected ligament reconstructions had acquired the evidence needed to revive it.

This kickoff changed only this report and `evidence/anatomy/`. This audit made no changes to application code, model assets, shared status/memory or Git history. Other chats continued work in the shared checkout; their later CSS/status changes are outside this audit. The report specifies work for later allocation; it does not authorize the backlog or establish independent clinical validation.

## Evidence and method

Required project/memory/contract/plan files were read, along with the supplement and unresolved registries, source pin, README, exporter, collection-library writer, marker registration, catalogue, conditions, loader and relevant tests. The requested review filenames resolve under `docs/reviews/`, including [anatomical-references.md](../reviews/anatomical-references.md) and [DATTL-PILOT.md](../reviews/DATTL-PILOT.md), rather than the project root. `PROJECT.md` accurately reflects the latest application change; later status and uncommitted programme documents are manager-owned context.

The live Blender tools returned `MCP tool blender/get_addon_status is not available to the model` and the equivalent scene-info error; the namespace then disappeared. **No live scene was accessed or modified.** Instead, separate Blender 5.2.1 LTS processes ran with `--background --factory-startup`, appended the **Crus atlas collection**, and evaluated selected objects from the pinned source in disposable memory. No scene-library copy, production export, `.blend` save, add-on update or restart of the user's Blender occurred. These are fresh background renders, not screenshots of the live Blender window.

Source SHA-256 was checked against [assets/source.json](../../assets/source.json): `9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd`. The inventory contains **7,184 source object names**. The accepted library contains **94 meshes** matching current manifest vertex/polygon counts and bounds. The source includes out-of-region objects such as wrist retinacula; inventory matches are not candidate acceptance.

Concrete artifacts:

| Artifact | What it establishes |
| --- | --- |
| [Geometry audit](evidence/anatomy/geometry-audit.json), [source inventory](evidence/anatomy/source-object-names.txt), [inspection script](evidence/anatomy/inspect_source.py) | Evaluated geometry, component membership, materials, boundaries and app-coordinate bounds. Components use edge connectivity; this is topology, not muscle identity. |
| [Contact screen](evidence/anatomy/candidate-contact-screen.json), [render/screen script](evidence/anatomy/render_candidates.py) | Triangle intersections and vertex-to-surface proximity for QP and plantar interossei against the listed foot bones and seven soft-tissue targets. No claim of exhaustive whole-atlas collision clearance. |
| [Metadata recheck](evidence/anatomy/metadata-recheck.json), [script](evidence/anatomy/verify_metadata.ts) | 94 catalogue/GLB entries, 20 cards, 25 marker target IDs; Draco/COLOR_0; accepted library/manifest agreement; dATTL's pinned 28-face membership. |
| [Marker recheck](evidence/anatomy/marker-recheck.json), [script](evidence/anatomy/verify_registration.py) | All six foot marker positions and source-face registrations reproduce, with the recorded GLB checksum. This proves registration reproducibility, not clinical placement accuracy. |

Atlas units remain nominal millimetres: +X medial, +Y proximal, +Z anterior. The unchanged exporter mapping from source world coordinates to atlas coordinates is `X=(x+0.075112879)*1000; Y=z*1000; Z=-(y-0.035191711)*1000`. Rendering converts atlas coordinates to Blender `(X,-Z,Y)`. No left-side mirroring or individual candidate fitting was used.

## Main findings: observations versus interpretation

### Lumbrical coverage needs an explicit limit

**Observed:** `foot_lumbricals` is bound to `Lumbrical muscles of foot.r` in [build-atlas.py](../../scripts/build-atlas.py). Both contain **207 vertices / 418 polygons / one edge-connected component**. App bounds are X −13.370…2.322, Y 12.944…33.170, Z 29.732…123.690 mm. The isolated context render shows one narrow muscle course on the medial side of the second ray; it does not show four separate lesser-toe courses. [The current catalogue](../../src/catalogue.ts) uses the plural group title and the same generic origin/action text as five other intrinsic-foot entries, without a source-coverage limit.

**Interpretation:** the selected geometry provides limited lumbrical coverage. The course is consistent with a medial/first-lumbrical region, but **one connected component does not prove that it is exactly one named muscle**, nor prove that every other lumbrical is absent from every source object. Do not rename it “First lumbrical” as a verified identification. The full source inventory has only one right object explicitly named `Lumbrical muscles of foot.r`; that fact alone also does not settle anatomy hidden under other labels.

Published dissection distinguishes lumbrical attachments mainly continuing into dorsal aponeuroses/EDL terminal tendons from the predominantly phalangeal attachment of interossei. This argues against repeating undifferentiated “digital tendons and phalanges” text for both groups. [Oukouchi et al., 25 dissected feet](https://pubmed.ncbi.nlm.nih.gov/1436952/). The conventional four-lumbrical arrangement and its layer relationship are described in [Chandrupatla et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10231165/); that general anatomy must be separated from what this model actually shows.

![Current lumbrical source coverage, with FDL and bones; red is muscle, ochre is tendon](evidence/anatomy/lumbrical-coverage.png)

### Plantar interossei are the strongest first addition candidate

**Observed:** unused `Plantar interossei muscles.r` has **627 vertices / 1,242 triangular faces**, no modifiers, zero boundary edges and three disconnected components. All faces use the upstream material `Adductor`; that is source labeling, not histological validation. The source is already in the atlas's registered frame.

| Component seed | Vertices / faces | App bounds, min → max (mm) |
| --- | --- | --- |
| 0 | 223 / 442 | (−33.766, 17.522, 63.602) → (−18.442, 41.862, 119.406) |
| 410 | 217 / 430 | (−42.868, 17.928, 58.121) → (−26.280, 38.897, 111.629) |
| 223 | 187 / 370 | (−61.427, 15.566, 47.619) → (−31.526, 30.271, 101.430) |

The source routes correspond spatially to rays 3–5. Contact screening found intersections with metatarsals 3/4/5 (**127/106/171 triangle pairs**) and proximal phalanges 3/4/5 (**43/58/46 pairs**). These are candidate attachment interfaces, not 551 independently established defects or verified entheses. No intersections were detected with the screened dorsal interossei, lumbrical entry, FDL, FHL, FDB, plantar aponeurosis or abductor hallucis. The closest screened dorsal-interosseous vertex-to-surface distance is 0.335 mm; this is not a global minimum triangle-to-triangle clearance.

**Interpretation:** identity and gross route are consistent with plantar interossei; source contact is concentrated on the expected corresponding bones. Published anatomy also describes soft-tissue origins, so the entry must not claim that every fascial/ligamentous origin is resolved. [Kalin & Hirsch, primary dissection study](https://pubmed.ncbi.nlm.nih.gov/3654378/), [Oukouchi et al.](https://pubmed.ncbi.nlm.nih.gov/1436952/). This clears the feasibility gate for a source-preserving review build. Release still requires the attachment/collision and app checks specified below.

![Plantar interossei alone with bones; current dorsal-interosseous mesh hidden](evidence/anatomy/plantar-interossei-isolated.png)

### Quadratus plantae is credible but not yet cleared

**Observed:** unused `Quadratus plantae muscle.r` has **590 vertices / 1,176 triangular faces**, one component, zero boundary edges, and source material `Flexion fingers`. App bounds are (−26.653,17.379,−26.814) to (8.947,34.383,49.990) mm. Fresh sole and medial renders show a heel-to-flexor-tendon course. The contact screen found **111** triangle pairs with calcaneus, **192** with FDL tendon, **151** with FDB and **132** with abductor hallucis. No FHL intersection was detected in this screen.

**Interpretation:** source identity and gross placement are plausible, but the FDB/AH intersections are unresolved interfaces. Numerical overlap alone does not establish clinically meaningful penetration; conversely, a plausible overview render cannot dismiss it. Missing input for acceptance is a localized section/contact review that classifies those intersecting patches and confirms both calcaneal heads and distal tendon interface. If material corrective remeshing is needed, obtain source-specific attachment review before changing shapes.

QP's relationship to FHL slips varies, and the literature does not justify adding an idealized extra slip to this source. [Hur et al., 50 specimens](https://pubmed.ncbi.nlm.nih.gov/21812033/), [Beger et al., 20 feet](https://pmc.ncbi.nlm.nih.gov/articles/PMC6136317/). These studies support anatomical interpretation, not transplanting their measurements into this model.

![Quadratus candidate with plantar flexor tendons; superficial layers hidden for inspection](evidence/anatomy/quadratus-sole.png)

Further views: [QP medial](evidence/anatomy/quadratus-medial.png), [QP with covering layers](evidence/anatomy/quadratus-layer-context.png), [plantar interossei oblique](evidence/anatomy/plantar-interossei-oblique.png), [plantar plus dorsal interossei](evidence/anatomy/plantar-interossei-sole.png). Covering layers obscure QP in the assembled view; those views were not exploded or repositioned. No image establishes fine enthesis or histology.

## Claim-to-source / geometry matrix

| Claim or opportunity | Current geometry / implementation evidence | Independent support checked now | Disposition |
| --- | --- | --- | --- |
| Lumbrical entry represents a complete group | One narrow visible source course, 207/418; generic catalogue copy | [Oukouchi](https://pubmed.ncbi.nlm.nih.gov/1436952/) distinguishes lumbrical insertion; [Chandrupatla](https://pmc.ncbi.nlm.nih.gov/articles/PMC10231165/) describes conventional arrangement | Explicit partial-coverage text; individual identity remains qualified. |
| Add plantar interossei | Three source components; expected corresponding bony contacts; no screened soft-tissue intersections | [Kalin & Hirsch](https://pubmed.ncbi.nlm.nih.gov/3654378/), [Oukouchi](https://pubmed.ncbi.nlm.nih.gov/1436952/) | First feasible new group, preserving the entire source mesh; detailed origins/expansions remain limited. |
| Add QP and imply universal FHL connections | Existing source candidate contacts calcaneus/FDL and two neighbouring muscles | [Hur](https://pubmed.ncbi.nlm.nih.gov/21812033/), [Beger](https://pmc.ncbi.nlm.nih.gov/articles/PMC6136317/) show variable connections | Candidate only; contact review required; do not invent FHL slips. |
| Complete plantar aponeurosis | Accepted 240 vertices / 211 polygons / one open sheet; covering-layer render ends in a coarse forefoot margin | [Chen et al., cadaveric study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3879302/) describes differentiated distal bundles | Existing partial-source wording is appropriate. Underlying FDB tendons are not proof of fascia branches. |
| dATTL is verified upstream anatomy | Source Tibionavicular object still has 88-face and 28-face components; exact selected face list matches pin | [Gregersen et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9201323/) supports variable deep/superficial bands, not this object's identity | Preserve “interpreted,” alternative capsular/tibionavicular-slip identity and incomplete deltoid disclosure. |
| Distal IOL can be filled from the membrane | Existing exclusion requires paired footprints/transition; no new registered donor or annotation found | [Tano et al., micro-CT/dissection/histology](https://pubmed.ncbi.nlm.nih.gov/33983148/) describes heterogeneous architecture and perforator relationship | No revival. This kickoff did not repeat the historical full footprint-section adjudication. |
| Available spring strap supports tibiospring | Fresh source candidate remains 16 faces / one component; no new receiving-surface input | [Gregersen](https://pmc.ncbi.nlm.nih.gov/articles/PMC9201323/) supports spring insertion relationship | Receiving surface and registered origin/insertion still missing. Do not attach tibiospring to a name alone. |
| Disputed superior fibular retinaculum can be separated cleanly | 328 vertices / 348 polygons / one component, matching prior geometry | Historical location review in [IMPLEMENTATION](../reviews/IMPLEMENTATION.md); no new independent identity confirmation obtained | Keep disputed label, stable ID and hidden default. Other named retinacula are inventory leads, not replacements. |
| Plantar fasciopathy marker indicates proximal underside attachment; spur is not diagnostic | Reproduced source face 28 and marker at (9.073,11.831,−29.139); current card is explicitly schematic | [AAOS plantar fasciitis](https://www.orthoinfo.org/diseases--conditions/plantar-fasciitis-and-bone-spurs/) | No wording defect identified in this sampled claim. No clinical validation inferred from projection. |
| Navicular N spot differs from medial TP insertion | Marker reproduces at (−0.155,74.716,29.088); text says proximal dorsal region | [Potter et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC2579456/) supports the dorsal landmark and limitations of tenderness | Retain location and “not diagnostic.” Historical study is not used to prescribe current imaging/treatment. |
| Talar osteochondral lesion concerns cartilage and underlying bone | Marker reproduces at (10.011,83.893,−6.471); card identifies a deep schematic dome site | [AOFAS patient education](https://www.footcaremd.org/foot-and-ankle-conditions/ankle/osteochondral-lesion) | Current claim supported. No measured defect, lesion grade or palpation target is asserted. |
| Posterior tibial tendon change alone proves collapsing deformity | Current card already says it does not; no deformed model exists | [AAOS PCFD](https://www.orthoinfo.org/diseases--conditions/posterior-tibial-tendon-dysfunction/) describes involvement of tendon and other supports | Preserve this distinction in education changes; adding a spring-related mesh would not create a deformity simulation. |

Reference access: the official source repository, Tano's abstract and Gregersen's text were opened. Some direct PMC/PubMed opens returned CAPTCHA/empty pages; indexed primary-article text/abstracts were available for the other linked studies. No claim is made that all published figures were inspected during this kickoff. No external article illustrations were copied into the app or evidence.

## Ranked feasible-addition shortlist

This ranking concerns geometry additions; the coverage correction remains the first accuracy fix.

| Rank | Candidate / proposed stable identity | Available source evidence | Readiness / remaining input |
| --- | --- | --- | --- |
| 1 | `plantar_interossei` | `Plantar interossei muscles.r`; 627 vertices / 1,242 faces / three components; rendered and contact-screened | Ready for bounded source-preserving integration review. Verify all component/bone interface patches and final app picking; no complete soft-tissue-origin claim. |
| 2 | `quadratus_plantae` | `Quadratus plantae muscle.r`; 590 / 1,176; rendered and screened | Credible candidate, blocked from release by unclassified FDB/AH contacts and attachment detail review. |
| 3 | `flexor_hallucis_brevis` as one group initially | `Medial head of flexor hallucis brevis.r` 514 faces and `Lateral head…r` 966; each one component | Inventory/evaluated counts only. Need sesamoid/proximal-phalanx attachment renders, FHL-channel review, collision screen and primary source review. No geometry acceptance yet. |
| 4 | `abductor_digiti_minimi_foot` | `Abductor digiti minimi of foot.r`; 1,280 faces / one component | Inventory only. Confirm calcaneal and fifth-toe course; avoid confusing metatarsal expansions with primary insertion. |
| 5 | `adductor_hallucis` as one group initially | `Oblique head of adductor hallucis.r` 904 faces and `Transverse head…r` 366 | Inventory only. Verify lateral sesamoid/proximal-phalanx relationships and transverse origin surfaces; independent anatomy review still required. |
| 6 | Ankle flexor/extensor retinacula, names not yet accepted IDs | Flexor ankle 358 faces; superior extensor 133; inferior extensor 169 | Lower priority because a neighbouring source label is already disputed. Need course/attachment review against corresponding tendons; do not overwrite historical disputed ID. |

All proposed source-derived additions retain **Z-Anatomy CC BY-SA 4.0**, the pinned source revision and upstream BodyParts3D credit. The [official repository's licence and attribution](https://github.com/Z-Anatomy/Models-of-human-anatomy) were checked. Literature supports claims; it is not a licence to copy publication artwork or a substitute for mesh provenance. No new asset dependency, generated anatomy or primitive filler is necessary.

## Prioritized tickets

### A1 — Disclose modeled lumbrical coverage (first implementation ticket; S)

**Problem/evidence:** a plural group label plus generic teaching copy can imply coverage beyond the narrow rendered source course. See the numeric and visual evidence above. **Scope:** retain `foot_lumbricals` and unchanged source geometry; replace title/description/attachment copy and add primary references/coverage review. No new muscle or confirmed ordinal identity.

**Files:** `src/catalogue.ts`; regenerated `public/models/right-lower-leg.glb`, `public/models/manifest.json`, `assets/generated/crus-atlas.blend` metadata; add the limitation to `assets/unresolved.json`; a short review note allocated by the manager. `assets/required-parts.json` ID stays unchanged. **Dependencies:** education lead coordinates its intrinsic-muscle copy; engineering owns any shared schema changes. Existing `description`/`provenance` fields suffice—no new schema required. **Acceptance:** the detail and tree disclose partial coverage, underlying source name stays traceable, geometry and markers are unchanged, no claim that a component count establishes muscle identity. **Verification:** precise checklist and copy below.

### A2 — Integrate the source plantar-interossei group in a review build (M)

**Problem/evidence:** users can see dorsal interossei but cannot explore the source-supported plantar group. **Scope:** add exactly one ID `plantar_interossei`, bound to the entire `Plantar interossei muscles.r` object; no sculpting, new tendon partitions or per-muscle numbering UI. **Files:** `assets/supplements.json`, generated GLB/manifest/library, README counts/coverage, focused source-contact review record; `src/catalogue.ts` should ingest the existing supplement format without special cases. **Dependencies:** manager authorization/file allocation; anatomy attachment approval; education copy; final visual/picking review. **Acceptance:** source checksum, exact topology/positions and stable identity; all 1,242 faces retained; screened interface clusters classified; no silently invented origins; original 94 shapes and all marker positions preserved. **Verification:** source/decoded geometry comparison, contact review, metadata tests/build, Sole/oblique/picking/explode checks. Fully specified candidate below. This is feasible, not pre-approved for release.

### A3 — Resolve QP contact interfaces before an addition (M)

**Problem/evidence:** useful existing source candidate intersects FDB and abductor hallucis. **Scope:** produce localized sections and triangle-patch views, classify source overlap versus attachment, identify both calcaneal and tendon interfaces; only then propose `quadratus_plantae`. **Files:** a review record/images first; `assets/supplements.json` and generated model only after acceptance. **Dependencies:** anatomy reviewer and A2's source-preserving review method. **Acceptance:** explicit disposition for the 151 FDB and 132 AH pairs and both attachment regions; no unapproved rerouting or FHL slips. **Verification:** repeat triangle screen plus plantar/medial sections, reviewer notes, and standard model/marker checks if later integrated. Missing input is localized contact adjudication, not a missing mesh or licence.

### A4 — Review FHB around existing sesamoids (M)

**Problem/evidence:** sesamoids are selectable while two relevant source muscle heads are unused. **Scope:** inspect the two named FHB sources as a single candidate group and prepare structure-specific copy. **Files:** review evidence first; supplement/GLB/library/manifest only upon acceptance. **Dependencies:** primary anatomical sourcing, source-specific attachments, source material-boundary inspection and collision review with FHL and sesamoids. **Acceptance:** distinguish head geometry from sesamoid bones and tendon routes; resolve proximal and distal endpoints; no complete hallux apparatus claim. **Verification:** sole/oblique isolated and assembled renders, exact face conservation, attachment report and existing metadata checks. Inventory counts alone do not satisfy this ticket.

### A5 — Audit crowded plantar tendon/sheath interfaces (M)

**Problem/evidence:** source partitions are conserved but current tests do not establish anatomical contact quality; their “inventory avoids overlap” test concerns exploded bounding boxes. **Scope:** one focused review of FHL/FDL crossing and their represented sheath segments, including source colours and cut boundaries. **Files:** review record first; update catalogue/supplement coverage text if warranted; geometry changes require a separate approved finding. **Dependencies:** primary studies already linked in the anatomical review; engineering can help reproducible triangle/section checks. **Acceptance:** distinguish cut partition boundaries from holes introduced by processing; identify enclosed tendon segments; label unresolved interconnections without adding them. **Verification:** source-to-output face/colour comparison, region sections, sheath isolation and app transparency/picking review. Do not run a generic mesh repair on anatomical source surfaces.

### A6 — Complete a claim/marker review of the remaining clinical cards (M)

**Problem/evidence:** six added foot registrations now reproduce, but the other 19 marker instances were only checked for valid IDs here; a bounding-box test is not anatomical registration. **Scope:** pair each remaining marker with its intended tissue/region and source-supported claim; retain symbols as examples. **Files:** `src/conditions.ts`, `src/landmarks.json` and registration audit only where a demonstrated issue requires correction; review table regardless. **Dependencies:** education and anatomy review; do not overwrite valid marker coordinates incidentally. **Acceptance:** every changed claim has a suitable direct source; every moved marker records an anatomical reason and registered face/region; internal/region symbols remain distinct from surface targets. **Verification:** all 25 targets, before/after coordinates, claim checks and focused browser views. Current PTTD/PCFD, navicular and OLT qualifications should survive.

### A7 — Keep unresolved anatomy visible in teaching and require evidence before revival (S for disclosure; L for new acquisition)

**Problem/evidence:** complete-group names can conceal source gaps; distal IOL, tibiospring, fascia branches and retinaculum identity remain unresolved. **Scope:** expose the existing limitations at relevant structure/learning views; maintain an evidence request for each missing surface rather than authoring filler. **Files:** `assets/unresolved.json`, relevant catalogue/supplement wording; any shared UI presentation allocated to visual/education. **Dependencies:** new registered donor/footprint data for reconstruction; primary references alone are insufficient. **Acceptance:** dATTL remains interpreted; disputed retinaculum remains hidden by default; compartment guides remain schematic; no rejected construction revived. **Verification:** compare against rejected-approaches ledger and current IDs/defaults; inspect relevant detail views. Acquisition is a separate authorization, not a prerequisite for the small disclosure work.

## A1: implementation-ready specification

Keep stable ID **`foot_lumbricals`**, type `muscle`, compartment `foot`, laterality `right`, source **`Lumbrical muscles of foot.r`**, provenance kind **`source_mesh`**, and source **`Z-Anatomy / BodyParts3D`**. Keep normal muscle tissue colouring and the registered coordinates; no reattachment or geometry mutation is needed. Keep the source licence/attribution as above.

Proposed copy, for education lead review:

> **Lumbricals of foot · partial source**
>
> **Origin:** Long flexor tendon region in the plantar foot; the modeled source course is incomplete as a group representation.
>
> **Insertion:** Toward the medial second-ray digital expansion region; fine attachment identity is not independently validated.
>
> **Action:** Lumbricals help flex the toe knuckles and extend the interphalangeal joints; the model does not show the complete group.
>
> **Description:** This entry shows one narrow connected source course on the medial side of the second ray. It does not demonstrate the full four-lumbrical arrangement. The source calls the object “Lumbrical muscles of foot”; exact individual identity and fine digital attachments remain unverified. Connected-component count alone does not identify a muscle.

The general functional statement describes the anatomical group; the source-coverage sentences describe this model. Use [Oukouchi](https://pubmed.ncbi.nlm.nih.gov/1436952/) for insertion relationships, [Chandrupatla](https://pmc.ncbi.nlm.nih.gov/articles/PMC10231165/) for the conventional group/layer context, and the anatomical background in [this cadaveric foot-lumbrical case series](https://pmc.ncbi.nlm.nih.gov/articles/PMC10319485/) for the stated toe-joint action. Do not imply that the case series validates the source geometry or quantifies normal muscle performance. Do not claim the visible source was dissected or independently validated. A short reviewer-selected alternative to the proposed insertion phrasing is acceptable if it retains the explicit uncertainty; do not promote the probable first-lumbrical interpretation to a confirmed label.

Implementation sequence:

1. Allocate `src/catalogue.ts` to one editor. Give `foot_lumbricals` its own copy/provenance override instead of leaving it in the generic intrinsic-foot text loop. Use the existing fields, preserve source attribution, and set a deliberate primary-reference link instead of a Wikipedia URL synthesized from the new qualified title.
2. Add a `foot_lumbricals` partial-source coverage record to `assets/unresolved.json`, pointing to the geometry/visual evidence. Do not add a fabricated missing-muscle mesh or change any other unresolved disposition.
3. Snapshot current source/GLB geometry and marker hashes. Prepare metadata, rebuild using the existing exporter with active-scene restriction, then regenerate the **collection** library. This step synchronizes changed display/provenance metadata in the GLB/manifest/library; it must not change anatomy. Never overwrite `assets/authored/`.
4. Compare all 94 meshes' topology, positions, colours and transforms with the baseline; expect unchanged source geometry. Prefer identical Draco primitive payloads. If a different encoder causes changes, document decoded differences and stop for review rather than accepting unexplained geometry drift. Preserve `src/landmarks.json` byte-for-byte; the six-marker audit's GLB checksum may need refreshing solely because metadata bytes changed, with marker positions/faces unchanged.
5. Run existing `npm test` and `npm run build`; no new test merely mirroring the prose. In a private browser session, search “lumbrical,” select/focus/isolate, view Sole, inspect disclosure/reference links, restore and exercise all three explode/reassembly modes. Confirm the model loads with 94 IDs and no metadata mismatch. Save one detail view and one isolated context view.

Done means the partial-source limitation is visible, all existing identity/geometry/marker contracts hold, and the report records checks actually run. It does not require new anatomy, complete foot teaching or a new validation framework.

## A2: first feasible geometry candidate specification

**Identity/source:** `plantar_interossei` / “Plantar interossei of foot”; `muscle`, `foot`, `right`, `source_mesh`; binding `[["Plantar interossei muscles.r","all"]]` in `assets/supplements.json`. Do not reuse/rename `foot_interossei`, which currently means dorsal interossei. Initially preserve the three components within one selectable group to match that existing grouping contract.

**Proposed teaching copy:** “Three source muscle courses associated with metatarsals and proximal phalanges of toes 3–5. Plantar interossei draw these toes toward the second-toe axis and assist toe-joint control. This source does not separately resolve every soft-tissue origin or fine extensor-expansion attachment.” Origin: “Medial metatarsal regions of rays 3–5; additional soft-tissue origins are not separately resolved.” Insertion: “Corresponding proximal phalangeal base regions of toes 3–5; fine expansions are not separately resolved.” Support the general relationships with [Kalin & Hirsch](https://pubmed.ncbi.nlm.nih.gov/3654378/), [Oukouchi](https://pubmed.ncbi.nlm.nih.gov/1436952/) and [Chandrupatla](https://pmc.ncbi.nlm.nih.gov/articles/PMC10231165/); review phrasing with the education lead.

**Registration and attachment evidence:** use the existing source transform exactly, with no independent translation/scale. Pin all 627 vertices/1,242 faces and the three component memberships recorded in `geometry-audit.json`; seeds are audit references, not anatomical labels. Review the complete candidate triangles listed for each bony contact in `candidate-contact-screen.json`. Save annotated surface regions for the three metatarsal and three proximal-phalangeal interfaces, with source checksum, face indices, app coordinates and reviewer rationale. The nearest points in the screen are search aids, not attachment annotations by themselves.

**Collision gate:** inspect those six interfaces in source-preserving sections plus the supplied sole/oblique views. Confirm any bone embedding remains localized to the supported origin/insertion regions. Repeat screening against all newly visible local tissues, including any concurrently accepted supplement. Do not infer a watertight anatomical connection from overlap, or a valid attachment from proximity. Unexplained mid-belly bone penetration or nonattachment soft-tissue collision blocks release. Keep a rejected candidate in review assets, not the app. No automatic smoothing, shrinkwrapping, Boolean union or procedural replacement.

**Tissue/licence:** all source polygons are the one muscle material `Adductor`; preserve tissue assignment using the existing muscle palette and colour-attribute export. Do not invent tendon material regions. Record pinned Z-Anatomy revision/checksum and CC BY-SA 4.0/upstream credit in provenance, generated manifest and attribution as applicable. No new dependency or asset download is needed.

**Model implications:** expected membership is the baseline plus this ID (**95** if A2 is the sole addition); existing tests should derive membership, not hard-code that count. Expected atlas pre-triangulation total is baseline 130,758 plus 1,242 = **132,000** under the unchanged pipeline. Export one mesh for the new group with matching extras and COLOR_0/Draco; append it to the existing editable collection. Existing 94 meshes, frozen compartment guides and all 25 marker coordinates remain unchanged. No new clinical condition or marker is required merely because the muscle is added.

**Required validation:** compare exact source topology/positions and component membership; verify all baseline decoded meshes/colours/transforms, catalogue/GLB/manifest/provenance consistency, licence notices, and the six foot registrations against the new GLB checksum. Run existing tests/build. Inspect assembled and isolated Sole/oblique views; search/select/direct-pick the group; exercise focus, hide/restore, clipping, all explode modes and reassembly; confirm added geometry does not hide existing clinical symbols unexpectedly. Have an anatomy reviewer accept the attachment record separately from software checks. These are bounded acceptance steps, not permission to add the rest of the shortlist.

## Cross-pillar coordination and limits

- **Education:** use A1's partial-source disclosure; generic group anatomy and model extent need separate sentences. Do not teach four visible lumbricals or complete intrinsic musculature. A2 can support a dorsal-versus-plantar comparison after its review; no guided path should depend on unaccepted QP geometry.
- **Visual:** use controlled visibility to reveal deep structures; preserve distinct muscle/tendon/cartilage and schematic-guide treatment. Available QP/interosseous images are review evidence, not a changed app. Adding muscles may increase occlusion, so visibility/picking matters more than adding polygons.
- **Engineering:** metadata validation and bounding-box checks are necessary but do not validate attachments. Keep stable IDs, exact source registration, source/authored/generated separation, and marker-checksum refresh logic. A1/A2 both touch generated assets: serialize rebuilds and compare against one agreed baseline.
- **Manager:** assign catalogue/registry ownership before implementation; retain shared status and approval of the first batch. No implementation was performed here. Browser workflow instructions were read; this anatomy kickoff did not start a browser/server or depend on another pillar's browser results.

Fresh checks run: isolated Blender 5.2.1 collection/source inspection, pinned source checksum, seven background review renders, QP/plantar-interosseous triangle screens, exact 94-entry metadata/count/bounds checks, dATTL face-list comparison, six foot-marker registration rechecks, 25 marker target-ID checks and read-only Git scope checks. The five surface marker centres are within 0.00024 mm of their registered uncompressed surfaces after coordinate rounding; calcaneal stress is intentionally internal and 9.561 mm from its nearest surface. These are computational values in nominal source units, not clinical measurement accuracy.

Not run here: app-wide `npm test`/build, browser flows, representative-device performance, exhaustive all-pair contact analysis, all 20 clinical cards' full imaging claims, independent clinician validation, or new source acquisition. The rendered candidate check does not validate histology, entheses, tendon force transmission or population variability. No full-source absence claim is made from names or connected-component counts. Background Blender emitted only `use_nodes` deprecation warnings; rendering and recorded checks completed. Live MCP unavailability is the precise reason live-scene screenshots are absent.

**Pause point:** review A1 and the gated A2 candidate; do not implement the remaining tickets without allocation.

## Batch 2 — interface gate and preservation setup

2026-11-05. The user authorized implementation of the bounded second batch. This section supersedes the kickoff's preliminary plantar-interossei feasibility ranking. **Gate result: withhold `plantar_interossei`; no supplement has been added.** The useful A1 lumbrical limitation is now recorded in `assets/unresolved.json`; Education owns the actual catalogue copy. Existing gap dispositions are unchanged. QP and all other geometry candidates remain outside this batch.

The manager's copied baseline in `output/pillars/batch2-baseline-20261105/` was verified against its SHA-256 record before review. The shipped GLB, generated library/manifest/partition audit, foot-registration audit, `src/conditions.ts` and `src/landmarks.json` still matched that baseline at the gate checkpoint. [Preservation setup](evidence/anatomy/batch2-preservation-setup.json) decodes all 94 original Draco meshes using the installed local decoder and confirms identical topology/index arrays, POSITION/NORMAL/COLOR_0 attributes, primitive payloads and transform chains. This is a working comparison prepared for the final metadata synchronization, not a claim that the final export has already happened.

### Six source interfaces: actual classifications

The isolated background workflow evaluated the same pinned source object and exact existing transform, retaining all **627 vertices / 1,242 triangular faces / three components**. Every intersection pair records the candidate source face, target loop triangle and original target polygon in [batch2-interface-audit.json](evidence/anatomy/batch2-interface-audit.json). The figures show all intersecting candidate triangles in gold, plus orthogonal sections through the deepest sampled interior point. Numeric source positions/topology were preserved in ignored `output/pillars/anatomy/batch2-candidate-exact.json` for any future comparison; no source geometry was edited.

| Interface | Source component seed; intersecting faces / triangle pairs | Maximum sampled interior depth, nominal mm | Classification and annotated figure |
| --- | --- | --- | --- |
| Metatarsal 3 | 0; 69 / 127 | 0.350 | Shallow source interpenetration along the medial origin region, with a separate distal contact patch at the head. It is not a defined enthesis boundary. [Full patch and sections](evidence/anatomy/batch2-interface-metatarsal_3.png). |
| Metatarsal 4 | 410; 56 / 106 | 0.484 | Shallow origin-region embedding; bulk of the source belly remains external. [Full patch and sections](evidence/anatomy/batch2-interface-metatarsal_4.png). |
| Metatarsal 5 | 223; 91 / 171 | 0.480 | Shallow origin-region embedding; no passage through the opposite cortex is demonstrated in the inspected section. [Full patch and sections](evidence/anatomy/batch2-interface-metatarsal_5.png). |
| Proximal phalanx 3 | 0; 17 / 43 | 3.223 | **Release gate fails:** the terminal muscle section is wholly enclosed within the represented bone in both sampled planes, not merely touching the medial external surface. [Full patch and sections](evidence/anatomy/batch2-interface-toe_3_proximal.png). |
| Proximal phalanx 4 | 410; 26 / 58 | 1.494 | Terminal geometry straddles the medial surface with substantial embedding. This requires attachment adjudication rather than an automatic proximity pass. [Full patch and sections](evidence/anatomy/batch2-interface-toe_4_proximal.png). |
| Proximal phalanx 5 | 223; 23 / 46 | 1.607 | **Release gate fails:** a terminal source section is wholly intrabony. [Full patch and sections](evidence/anatomy/batch2-interface-toe_5_proximal.png). |

For example, source face **195**, component seed **0**, has centroid **(−33.040951, 18.307974, 118.778015)** mm inside `toe_3_proximal`; its nearest target polygon is **432**, at **(−30.449856, 17.376266, 120.452240)** mm. Source face **450**, seed **223**, has centroid **(−59.844799,17.300903,100.194061)** mm inside `toe_5_proximal`, nearest target polygon **130**. These are geometry samples for inspection, not anatomical footprint annotations.

The method sampled every source vertex and face centroid within 12 mm of each contacted bone. Inside/outside classification used three ray directions with majority vote; all six target bones have zero boundary and multi-use edges. There was one ray disagreement for toe 4 on an unrelated seed-223 sample 10.656 mm from that bone; the majority classified it outside. It is recorded explicitly and is not the reported deepest sample. The depth values are **sampled lower bounds on the maximum**, not exact penetration maxima or a clinical tolerance. The gate fails because terminal muscle sections are enclosed inside represented bone without supported attachment surfaces, not because an arbitrary numeric cutoff was imposed. The primary dissection literature supports proximal-phalangeal attachments but does not license interpreting these intrabony endpoint shapes as normal muscle anatomy. [Oukouchi et al.](https://pubmed.ncbi.nlm.nih.gov/1436952/).

### Local collision screening and decision

All **94 accepted meshes** were screened, including all local tendons, muscle groups, fascia and sheaths. The only actual-anatomy intersections were the six bones above. Two additional contacts were with frozen **derived compartment illustrations**: `anterior_compartment` 101 triangle pairs and `deep_posterior_compartment` 12. They are recorded separately and are not misclassified as real fascial collisions. No accepted local soft-tissue intersection was detected; lack of triangle intersection is not proof of adequate physiological clearance.

The candidate passes source availability, licensing, gross identity/course and existing-frame registration checks. It **does not pass the distal attachment fidelity gate**. The exact-source-preservation requirement prevents clipping, reshaping, shrinking or moving those endpoints during this batch. `assets/unresolved.json` therefore records the withheld candidate and precise missing input: source-specific distal footprints plus anatomically reviewed corrected or alternative registered geometry. All three components remain intact outside production. No `plantar_interossei` supplement, authored filler or substituted candidate has been introduced.

The manager reviewed the third-toe sections and upheld the failed geometry gate, froze the catalogue at SHA-256 `60828aae7ace97d77e3e07e2665bca373159e307a32dac9d21586acd242e3557`, and explicitly released metadata-only synchronization. That synchronization is now complete. Membership remains **94**. No anatomy candidate was added or corrected.

### Production assets ready for integrated acceptance

Only the node teaching metadata for **abductor hallucis, extensor digitorum brevis and foot lumbricals** changed in the GLB. [Metadata-stage proof](evidence/anatomy/batch2-metadata-stage.json) establishes that every non-JSON chunk, including the complete BIN payload, is byte-identical; all JSON outside node extras is unchanged. The file grew from 697,976 to 701,304 bytes because of teaching text/references and coverage disclosure. The manifest stores geometry/provenance data, which are unchanged, so its original bytes were retained.

The **Crus atlas collection library** was loaded from the protected baseline into an isolated background Blender process, had only its custom metadata synchronized, and was saved as a collection library to staging. A second fresh process read it back. [Library proof](evidence/anatomy/batch2-library-readback.json) verifies all 94 native position/topology/edge/colour arrays, transforms, source identifiers and visibility flags unchanged, with every current catalogue field equal to its saved counterpart. Only after that check were the two production artifacts replaced. The live Blender scene was never accessed.

[Final decoded-geometry proof](evidence/anatomy/batch2-final-geometry-proof.json) independently decodes all 94 old/new Draco meshes: index topology, POSITION, NORMAL and COLOR_0 arrays, primitive payloads and transform chains are identical. Source IDs, source-object lists, representation/provenance and classification are also unchanged. Native exact-geometry comparison and the byte-identical manifest preserve source counts and bounds. The dATTL and other partition audit is byte-identical.

[Marker preservation proof](evidence/anatomy/batch2-marker-preservation.json) verifies that `src/landmarks.json` and `src/conditions.ts` remain byte-for-byte equal to the copied baseline: all **25** marker instances retain coordinates/scales and clinical claims. All six foot registrations reproduce their prior positions, source faces and target distances from the final native collection. **Only `glbSha256`** changed in `assets/review/foot-clinical-registration.json`, after the geometry and registration proofs passed.

| Production artifact | Final SHA-256 | Disposition |
| --- | --- | --- |
| `public/models/right-lower-leg.glb` | `a3c9e29de8ead82340152bd29967587875238e44ca315af702249bc95033bbda` | Three entries' metadata synchronized; BIN unchanged |
| `assets/generated/crus-atlas.blend` | `dddf8ee8296e80fb1c85aaeb4b06de8c4f98dc82a0b87a460bfca59f2d3b43e1` | Saved collection metadata synchronized; native geometry unchanged |
| `assets/review/foot-clinical-registration.json` | `b7d013a88ef7ca8c0c3679d9dc513835a1fdb654bb5786ac53d91cb6f7180f8f` | GLB checksum only |
| `public/models/manifest.json` | `cf219ba7ac2783bb1557906da7f70b67e7cae0b09aa9a9774897055d5646de2b` | Unchanged |
| `public/models/partition-audit.json` | `8c9342b5f9abaa36230a4d5a59ddeaeafef28e0c6304fc2148b8848a6430d51d` | Unchanged |

Actual final checks: **11/11 `npm test` tests passed**, including current teaching/coverage metadata equality, source metadata validation, partition accounting, layer membership and foot registration. Six annotated interface plots and source/clinical byte-preservation checks passed. Temporary logs/staging are under ignored `output/pillars/anatomy/`; reusable evidence scripts and compact proofs are in this pillar's evidence directory. No production export-script changes or dependencies were needed. No full model rebuild, mesh re-encoding, commits or deployment occurred.

Assets are ready for the manager to release the other pillars' integrated browser/build checks. This anatomy session has not claimed those final browser results or independent clinical validation. The withheld-candidate and partial-lumbrical records remain in `assets/unresolved.json`; `assets/supplements.json` is unchanged. Pause after the manager's integrated acceptance; do not start another geometry candidate.

## Batch 3 — flexor hallucis brevis candidate feasibility

2026-11-05 · review baseline `313b366` (application `b25b445`). **Decision: withhold this source pair from integration.** This is a bounded review of `Medial head of flexor hallucis brevis.r` and `Lateral head of flexor hallucis brevis.r`, not a new rejection of all possible FHB anatomy. Both source objects are available and registered, but unexplained soft-tissue intersections and incomplete attachment evidence prevent a pass-to-further-review recommendation for unchanged inclusion. No candidate was added, repaired, saved as a library or substituted. The plantar-interossei rejection was not reopened.

### Source identity, registration and actual coverage

The [reproducible audit](evidence/anatomy/batch3/fhb-audit.json) verifies the existing source SHA-256 `9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd`, revision `bb293be456f6d2245191f37752d14ec76894740d`. The source remains Z-Anatomy CC BY-SA 4.0 with the requested upstream BodyParts3D CC BY-SA 2.1 Japan attribution; the upstream project explicitly supplies both credits. This is source provenance, not independent validation of the meshes. [Official repository licence and attribution](https://github.com/Z-Anatomy/Models-of-human-anatomy#license).

| Pinned source head | Vertices / triangular polygons | Topology and material | App-coordinate extent, nominal mm |
| --- | --- | --- | --- |
| Medial | 259 / 514 | One edge-connected component; no boundary or multi-use edges; all 514 faces use `Flexion fingers` | X 2.977–15.970; Y 10.822–50.589; Z 39.163–122.493 |
| Lateral | 481 / 966 | One edge-connected component; no boundary or multi-use edges; all 966 faces use `Flexion fingers` | X −5.783–15.096; Y 8.880–47.382; Z 41.219–122.497 |

Neither object has a modifier or a separately assigned tendon material. A single material does **not** prove that every represented part is muscular tissue; it means these objects do not provide an explicit muscle–tendon boundary. Connected-component counts likewise do not establish anatomical identity or completeness.

Source world coordinates were converted using the existing transform, without repositioning: `X=(wx+0.075112879)*1000`, `Y=wz*1000`, `Z=−(wy−0.035191711)*1000`. An independent control imported `First metatarsal bone.r`: all polygon memberships and transformed vertices matched the accepted `metatarsal_1` exactly, with maximum vertex difference **0.0** nominal mm. The `.r` identities, this registration control and the actual medial/lateral courses beside the right first ray jointly support laterality; object names alone were not the test.

The [whole-object projections](evidence/anatomy/batch3/fhb-course.png) and [serial transverse sections](evidence/anatomy/batch3/fhb-serial-sections.png) show both bellies, their respective sesamoid regions and extensions toward the plantar base of the first proximal phalanx. FHL occupies the plantar groove, then the interval between the sesamoids. The medial head lies at greater X than the lateral belly distally. This supports gross identity/course, **not complete attachment coverage**.

Typical teaching anatomy distinguishes the two bellies' distal tendons, each incorporating a sesamoid, from their attachments to the corresponding sides of the proximal phalanx. The UAMS table includes cuboid/lateral-cuneiform origins; Kent's academic anatomy chapter describes a cuboid/third-cuneiform limb and a TP-tendon/septal limb of the origin, with FHL passing in the groove between the bellies. These descriptions do not make every contact with a nearby bone an attachment. [UAMS muscle table](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/), [Kent forefoot anatomy, printed page 25](https://www-s3-live.kent.edu/s3fs-root/s3fs-public/HV-ch-02-Normal-Anatomy-of-the-Forefoot.pdf#page=19).

In this pair, proximal surfaces lie around the **medial cuneiform and TP tendon**. Neither head intersects the cuboid or lateral cuneiform. The nearest sampled lateral-head vertices are 13.645 mm from the cuboid and 9.602 mm from the lateral cuneiform; these are vertex-to-surface samples, not exact triangle-distance minima. Together with the projections, they leave the complete described lateral origin unestablished. This is a limitation of the two inspected objects, not a claim that the entire upstream library lacks a separate common tendon or variant anatomy.

The distal complex also needs more than a bone contact label. Barták et al.'s 36-specimen study describes medial and lateral proximal-phalangeal attachments and medial blending with abductor hallucis. Owens and Thordarson's 42-specimen study found conjoined lateral FHB/adductor fibres extending from the lateral sesamoid to the phalanx, rather than a universally separate adductor insertion. Only the available English abstracts were used here; no specimen-specific footprint was transferred to this model. [Barták et al., 2011](https://pubmed.ncbi.nlm.nih.gov/21575558/), [Owens and Thordarson, 2001](https://pubmed.ncbi.nlm.nih.gov/11310858/).

### Bone interfaces and FHL/lumbrical findings

Both candidates were screened against **all 94 accepted meshes**, plus each other. The audit records every intersecting source triangle/polygon and target triangle/original polygon. Its sections preserve the geometry. Depths below are maximum **sampled** interior distances in nominal mm, not exact maxima or clinical tolerances.

| Interface | Medial head: pairs; sampled depth | Lateral head: pairs; sampled depth | Section-based interpretation |
| --- | --- | --- | --- |
| Medial cuneiform | 160; 0.403 | 343; 0.404 | Shallow surface embedding around proximal geometry; no verified footprint. [Medial](evidence/anatomy/batch3/fhb-medial-medial_cuneiform.png), [lateral](evidence/anatomy/batch3/fhb-lateral-medial_cuneiform.png). |
| First metatarsal | 133; 0.300 | 147; 0.240 | Shallow contacts along the first ray, including distal head region; do not label the entire contact strip an origin. [Medial](evidence/anatomy/batch3/fhb-medial-metatarsal_1.png), [lateral](evidence/anatomy/batch3/fhb-lateral-metatarsal_1.png). |
| Sesamoids | 69; 0.899 | 88; 0.944 | Correct respective sides are supported; surfaces straddle the bones. Unpartitioned source material does not define the tendon or enthesis boundary. [Medial](evidence/anatomy/batch3/fhb-medial-sesamoids.png), [lateral](evidence/anatomy/batch3/fhb-lateral-sesamoids.png). |
| First proximal phalanx | 36; 0.141 | 16; no sampled interior point | Both distal ends meet the plantar base region. The displayed sections do not show an entirely intrabony terminal component. The lateral triangle crossing exists despite no interior vertex/centroid sample; zero sampled depth is not clearance. [Medial](evidence/anatomy/batch3/fhb-medial-toe_1_proximal.png), [lateral](evidence/anatomy/batch3/fhb-lateral-toe_1_proximal.png). |
| Existing foot lumbrical mesh | No crossing | 51; 1.150 | **Unexplained belly overlap**, not a demonstrated shared attachment. Both orthogonal sections show overlapping enclosed regions. [Lateral-head sections](evidence/anatomy/batch3/fhb-lateral-foot_lumbricals.png). |
| FHL tendon | No crossing | 129; depth not classified | Actual surface crossings along the plantar groove, not just projection overlap. The target has open boundaries, so a closed-volume penetration depth is not claimed. [Lateral-head crossing sections](evidence/anatomy/batch3/fhb-lateral-fhl_tendon.png). |

The lumbrical example is source lateral-head **vertex 120**, at **(−3.720060, 20.868881, 86.792778)**, 1.150300 mm inside the closed accepted lumbrical surface, nearest target polygon **193**. All three rays agree. Its 29 intersecting source polygons span Z **80.066–98.000** mm. This is a sustained belly contact requiring adjudication; the review cannot establish whether the candidate, accepted lumbrical or both require correction.

For FHL, an actual segment/triangle crossing is at **(4.921022, 34.006252, 52.910686)**, source polygon **484**, target polygon **1230**. The 44 implicated source polygons span Z **47.831–120.292** mm; that bounding span does not imply one continuous intersection. The chosen section shows a shallow shared-surface intrusion, and the serial sections show the groove relationship. This does not prove physiological clearance or justify sliding the head away from FHL.

Other real-tissue intersections, retained for review in the same audit: medial head with TA tendon **18 pairs**, TP tendon **132**, abductor hallucis **231**, plantar aponeurosis **4**, crural fascia **14**; lateral head with TP tendon **287** and abductor hallucis **159**. These open surfaces were not assigned closed-volume depths. TP-origin and medial distal AH blending are anatomically plausible relationships, but those facts do not validate all these patches; notably the lateral-head/AH patch is proximal (Z 42.116–69.224 mm). These smaller interfaces were screened and located, not all independently adjudicated in sections. The heads themselves intersect in **327** pairs, with sampled reciprocal depths 0.296/0.382 mm. The frozen deep-posterior compartment guide intersects in **98/26** pairs; it is a derived illustration, not anatomical fascia.

### Decision, missing inputs and reproducibility

Availability, licence, gross identity, laterality and exact atlas-frame registration **pass**. Whole-muscle coverage, a defensible tendon/attachment partition and local soft-tissue compatibility **do not yet pass**. Withholding is based on the unexplained belly overlap and incomplete anatomical evidence, not an invented numerical clearance threshold. No destructive correction is justified by this review.

Reconsideration needs a bounded, source-specific attachment review identifying the proximal origin contribution, each head's distal tendon/sesamoid/phalangeal surfaces and its blending with AH/adductor. It also needs anatomically reviewed registered geometry or explicit anatomical adjudication that resolves the lateral FHB–lumbrical and FHB–FHL interfaces and accounts for the other recorded contacts. The current pair cannot be advertised as complete FHB or supplied with invented tendon regions. Sculpting, cropping, shrinkwrapping, moving or replacing it with primitives was outside this task and was not performed.

[Review script](evidence/anatomy/batch3/review-fhb.py) and [plot script](evidence/anatomy/batch3/plot-fhb.py) regenerate the audit and **12 figures**. From the project root, run the installed Blender with `--background --factory-startup --threads 2 --python-exit-code 1 --python docs/pillars/evidence/anatomy/batch3/review-fhb.py`, then `python docs/pillars/evidence/anatomy/batch3/plot-fhb.py`. The full numeric plotting geometry and logs are kept only in ignored `output/pillars/anatomy/batch3/`. No dependency was added. Blender MCP was unavailable, so these are isolated background calculations and scientific plots, not live-window screenshots.

The method uses Blender BVH triangle intersections and three-ray majority classification of every source vertex/polygon centroid within 12 mm of a closed contacted/key target. All relevant bones are closed with no multi-use edges. One near-surface medial-head/metatarsal sample disagreed across rays (vertex 83, distance 0.001649 mm); it is recorded and is not the deepest sample. Open tendons/sheets receive crossing evidence only. This does not exhaust all continuous-volume intersections, self-intersections, histology, dynamic clearance or population variability. A first optional crossing-probe attempt used an unavailable Blender helper; the corrected direct segment–triangle calculation and final plotting run completed successfully.

The audit's before/after SHA-256 maps and [final preservation check](evidence/anatomy/batch3/final-check.json) confirm all **11 frozen production files** unchanged: catalogue, conditions, landmarks, source pin, supplements, unresolved registry, GLB, manifest, partition audit, editable atlas library and foot-registration audit. The preserved unresolved registry still contains the plantar-interossei rejection. All figures were visually inspected and all report evidence links checked. No app test/build or clinical validation was needed or claimed for this evidence-only task. Shared UI changes from other pillars are outside this review. PM owns shared status, memory and commits; this report/evidence is uncommitted at handoff. **Pause here; no further candidate or integration work is authorized by this report.**
