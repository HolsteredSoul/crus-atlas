---
name: model-contract
description: Source-derived GLB, stable metadata and registered educational overlays
metadata:
  type: project
---
The atlas loads one of two Z-Anatomy Draco GLBs. The default is the 94-entry right leg. The user requested a separate lower arm, delivered at `?model=forearm` with 148 right-side entries. Preserve CC BY-SA attribution and tissue-region boundaries on both. The shared educational palette in src/tissue-palette.json is applied to source vertex colours, app materials and swatches. The user rejected primitive anatomy; no primitive fallback remains.

**Why:** Naming and functional controls did not make the earlier procedural leg credible. Actual source surfaces replace the failed approach, with full bony foot coverage.

**How to apply:** One mesh per catalogue ID, matching extras and provenance. Membership is the original required-parts registry plus supplements, not a fixed-count assumption. Numeric coordinates are millimetres, +Y proximal, +Z anterior, +X medial. Clinical symbols in landmarks.json are preserved source landmarks, not clinically validated. Keep anatomical fascia separate from the frozen illustrative hulls and partial deltoid coverage explicit. Public repository and GitHub Pages hosting were authorized and completed. The canonical hosting path is .github/workflows/pages.yml, deploying dist to https://holsteredsoul.github.io/crus-atlas/ after tests and a build with base /crus-atlas/. Local development retains its relative base. Do not convert to a server stack.

Keep the `forearm`, `forearm-soft` and `forearm-neurovascular` catalogues and matching JSON separate from the leg registries. Each model validates its own membership. The leg keeps its registered clinical markers and `VITE_ATLAS_GLB_URL`. The forearm uses its own GLB, manifest, camera presets and editable collection. Blender scripts take `-- forearm` for these outputs. See [the session plan and evidence](../docs/FOREARM-PLAN.md).

Both models use the clinical explorer. Keep the 20 forearm cards in `src/forearm-proximal.ts` and `src/forearm-distal.ts` with their own 21 markers in `src/forearm-landmarks.json`. After an arm export, run `scripts/register-forearm-clinical.py` then `scripts/audit-forearm.py` in Blender and review the results. The [contact review](../docs/FOREARM-OVERLAP-PLAN.md) covers the full bone screen, remaining soft-tissue intersections and alternative sources. Keep the original little-finger course and the two registered right-hand courses in `assets/authored/forearm-palmar-interossei.json` together under `hand_palmar_interossei`. Preserve the donor licence and attribution alongside the Z-Anatomy credit. Check the nerve junctions and neighbouring structures after any refit. Moving a single wrist segment can open a gap between branches.

The earlier [repair plan](../docs/FOREARM-REPAIR-PLAN.md) records 19 contact corrections, two fitted wrist bands, the source-derived digital extensor paths and residual limits. Preserve the original index tendon as the reconstruction template. Keep the decoded GLB checks because compression can reintroduce bone contacts. Four nerve markers now use nerve surfaces directly. Keep the limits visible on cards that use a nearby surface for an absent structure.

The user requested underside access on 2026-09-07, superseding the original above-floor-only orbit restriction. Keep the Sole preset, below-foot orbiting and focus direction preservation.

The 2026-09-07 supplement review accepted source partitions/meshes through A–F;
G reconstructions remain excluded with specific registration gaps in
assets/unresolved.json. No authored ligament was accepted. The historic superior
fibular retinaculum ID is a disputed source sheet, explicitly labelled and hidden
by default. See docs/reviews/IMPLEMENTATION.md and anatomical-references.md.

The dATTL pilot separated a previously embedded source component under `deep_anterior_tibiotalar`, preserving the assembled shape. Its identity is explicitly interpreted (possible talar tibionavicular/capsular slip); it is a source partition, not authored anatomy. See `docs/reviews/DATTL-PILOT.md`. Search connected components inside existing objects before treating missing object names as missing anatomy.


Foot clinical expansion: 20 educational cards now include proximal plantar fasciopathy, FHL sheath symptoms, three foot bone-stress sites and a talar-dome lesion. Reproduce the six new markers with scripts/register-foot-clinical.py and verify its pinned audit after a geometry swap; preserve the original registrations. The UI separates six anatomical fascia sheets from four schematic compartment guides without altering GLB metadata. Guide colours are a presentation override; actual tissue vertex colours remain intact. See docs/reviews/FOOT-CLINICAL.md for review scope and limitations.
