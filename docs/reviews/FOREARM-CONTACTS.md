# Right forearm bone contacts

The [final assembly checks](../FOREARM-REPAIR-PLAN.md) include five more
muscles, the two wrist bands and the decoded GLB. The figures here cover
the initial subset before the small compression allowance at the ulna.

**13 December 2026 · Blender 5.3 · Isolated correction check.** This check
covers eight muscles and six neurovascular selections. The
[contact step](../../scripts/forearm_contacts.py) reduced 3,757 intersecting
triangle pairs to zero for those 14 selections against 30 bones. This is a
geometric result for the editable meshes before other repairs and compression.
Exact footprints, vessel branching and tissue separation remain unverified.

## What changed

The starting point was the 54-part library at `52445af` plus the
[neurovascular sources](../../assets/forearm-neurovascular.json) and the
[three heads of triceps](../../assets/forearm-soft.json) evaluated in
the same frame. The [original audit](FOREARM-ACCURACY.md) identified the
principal muscle overlaps. The following values describe the isolated step
before any changes to the digital extensor paths or removal of a loose triangle.

| Selection | Deepest sampled point inside bone before correction, mm | Largest vertex shift, mm |
| --- | ---: | ---: |
| Triceps brachii | 6.727 | 11.770 |
| Anconeus | 1.405 | 2.029 |
| Flexor carpi ulnaris | 6.603 | 7.547 |
| Extensor carpi ulnaris | 5.244 | 13.340 |
| Extensor digiti minimi | 2.722 | 3.818 |
| Flexor digitorum superficialis | 2.065 | 3.581 |
| Extensor carpi radialis longus | 1.525 | 1.887 |
| Extensor carpi radialis brevis | 1.571 | 1.986 |
| Radial artery | 0.982 | 1.197 |
| Superficial radial nerve | 0.787 | 0.866 |
| Ulnar veins | 1.404 | 1.533 |
| Superficial palmar arch | 1.188 | 1.849 |
| Common palmar digital arteries | 1.118 | 1.150 |
| Proper palmar digital arteries | 1.083 | 1.088 |

## Basis for the corrections

- **Posterior elbow.** The three triceps heads moved together over the
  posterior olecranon, preserving the proximal crop at 535 mm. The closest
  triceps vertex was 0.177 mm from the ulna after correction. Anconeus
  follows the lateral epicondyle and proximal posterior ulna. The source
  cannot resolve the precise layers of the broad insertion described in
  [anatomical dissections](https://pubmed.ncbi.nlm.nih.gov/20056450/)
  and [a study of triceps tendon layers](https://pubmed.ncbi.nlm.nih.gov/30675548/).
- **Ulnar wrist muscles.** The ulnar head of flexor carpi ulnaris approached
  the medial olecranon. Parts of the ulnar head of extensor carpi ulnaris
  lay deeply inside the shaft, where the nearest exit could lead anteriorly.
  Following the posterior border required the largest movement in this review.
  The distal courses retain their respective pisiform and fifth metacarpal
  relationships. The disputed “Trapezius” source material remains an identity
  limitation. See [UAMS muscle attachments](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-upper-limb/).
- **Finger tendons.** The source has two distinct superficialis slips per
  middle phalanx on digits 2–5. Tracing the mesh from one reviewed vertex per
  slip allowed each to move out on its own side, consistent with the
  [paired insertion study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6535955/).
  The little-finger extensor moved toward the dorsal, ulnar side of the
  fifth knuckle, consistent with [ultrasound anatomy of the dorsal hood](https://pmc.ncbi.nlm.nih.gov/articles/PMC10716571/).
  This step leaves the source length and extent subject to separate review.
- **Radial wrist and circulation.** The paired wrist extensors clear the
  dorsoradial surface and remain near their respective metacarpal bases.
  Local adjustments kept the superficial radial nerve on the radial side,
  the ulnar veins anterior and the reviewed palmar vessels on the palm side.
  See [dorsal compartments](https://pmc.ncbi.nlm.nih.gov/articles/PMC4579750/),
  [superficial radial nerve course](https://pmc.ncbi.nlm.nih.gov/articles/PMC10253229/),
  [forearm vascular anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC8630952/)
  and [hand vessels](https://anatomy.ttuhscep.edu/musculoskeletal_system/hand_tables.html).

## Measurement and residual risk

The directions in the script are model-specific interpretations. For each
reviewed contact the script casts rays from enclosed samples to the actual
bone triangles in the chosen direction. Nearby source tissue moves with the
sample using a smooth falloff. The script limits local face distortion and
rechecks crossing triangles after each adjustment. Only vertex coordinates
change. The check counted 8,103 moved vertices and verified unchanged face indices,
edge and vertex counts and existing corner colours. No face reversed its
normal relative to the original. All 14 selections also passed the original
three-ray enclosure check at the 0.01 mm threshold.

Triceps intersections with flexor carpi ulnaris fell from 144 to 17 triangle
pairs, with maximum sampled depth falling from 2.63 to 0.46 mm. Intersections
with extensor carpi ulnaris fell from 40 to zero. Ten new pairs crossed
between anconeus and triceps, with a maximum sampled depth of 0.025 mm.
The maximum sampled depth of anconeus inside extensor carpi ulnaris increased
from 1.86 to 2.09 mm. In the opposite direction the maximum fell from 2.52 to
2.24 mm.

**Soft tissues still overlap.** For example, the largest sampled depth of
extensor carpi ulnaris inside flexor carpi ulnaris increased from 0.84 to
2.86 mm. The long radial wrist extensor now overlaps the short thumb
extensor by up to 0.40 mm at sampled points. The two digital flexor groups
still overlap by up to 2.08 mm. These measurements depend on mesh closure,
grouped components and sampling. Very small separations may also change
with Draco quantization. The model cannot demonstrate independently gliding
tendons, vessel patency or exact clinical relationships.
