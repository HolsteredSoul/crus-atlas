# Right hand source review

**13 December 2026.** Two right palmar interosseous courses were recovered
from BodyParts3D 4.3. The [registered surfaces](../../assets/authored/forearm-palmar-interossei.json)
supplement the little-finger course already in Z-Anatomy. The measurements
below compare those inputs with the editable atlas at `28d7a22`, **before**
contact corrections and compression. See the [integration review](../FOREARM-OVERLAP-PLAN.md)
for the delivered model.

## Source and reuse

*Set of palmar interossei of right hand*, BodyParts3D 4.3, © The Database
Center for Life Science (DBCLS). The [original OBJ](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/meshes/FJ1511_BP22900_FMA42402_Set%20of%20palmar%20interossei%20of%20right%20hand.obj)
is FJ1511 / BP22900 / FMA42402, distributed by
[Oliver Case](https://doi.org/10.5281/zenodo.22727173). Its SHA-256 matches
the 102,930-byte Git LFS object
`0796b6675a59e1784224a52a7fab1cc497d4a0cf548619358d7d38691ed58a6c`.
The concept ID comes from the OBJ header. The manifest also associates
this group with a broader FMA term.

The [distribution notice](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/LICENSE)
assigns [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/)
to the mesh and MIT to the software. The separate [DBCLS bulk archive](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)
now lists CC BY 4.0. CRUS retains the 4.3 distributor's share-alike notice.
CRUS selected, joined and aligned the two surfaces for adaptation under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
[Article 5(2), (4) and (10)](https://creativecommons.org/licenses/by-sa/2.1/jp/legalcode.ja)
allow a later licence with the same elements and require licence and
attribution information. Preserve both credits and the modification notice.

## Reproducing the muscle inputs

1. Obtain the OBJ above at revision `fd527e6f4daf732fd814314d9257df5877b844bc`.
   Check the digest and read the 1,239 vertex coordinates and 966 triangle
   records. Use the position indices before the slashes and subtract one.
   No code from the source repository is needed.
2. Apply the [JSON transform](../../assets/authored/forearm-palmar-interossei.json)
   as `p_viewer = p_obj @ matrix + translation`, with row vectors in mm.
   Positive X points medially, Y proximally and Z towards the palm. The
   rotation and uniform scale of 1.0336275 were estimated from matching
   right metacarpals, proximal phalanges, hamate, pisiform and trapezium.
   The JSON lists the 13 reference files. Starting from their bounding box
   centres, 35 iterations paired each source vertex with the nearest vertex
   on its corresponding atlas bone and refitted a single similarity transform.
   Across 3,560 source bone vertices, the median distance was 0.150 mm, the
   95th percentile 1.228 mm and the maximum 5.846 mm. These are sample
   distances between two meshes with shared ancestry.
3. For each course separately, group all vertices linked by distances at
   or below its recorded tolerance and replace each group by its mean.
   Remove duplicate triangles and those with height below 0.003 mm.
   Separate by shared edges, discard fragments of 40 triangles or fewer
   and sort the three large surfaces by minimum X. Retain the first for
   the index and the second for the ring finger. Omit the third to avoid
   duplicating the existing little-finger surface. Round to five decimals.
   The index required a 0.25 mm weld. A 0.01 mm trial preserved two small
   handles and three self-crossings. The ring needed only 0.01 mm.

| Course | Vertices / triangles | Position in sections | Baseline intersecting triangle pairs and deepest enclosed vertex |
| --- | --- | --- | --- |
| Index, digit 2 | 126 / 248 | Ulnar to the second metacarpal at Y 100 and proximal phalanx at Y 67 | Metacarpal 102 / 0.127 mm, phalanx 22 / 0.116 mm |
| Ring, digit 4 | 113 / 222 | Radial to the fourth metacarpal at Y 100 and proximal phalanx at Y 76 | Metacarpal 112 / 0.172 mm, phalanx 9 / no enclosed vertex |

Both surfaces are closed with outward winding, Euler characteristic 2
and zero nonadjacent triangle self-crossings in Blender 5.3. Their courses
agree with [hand ultrasound anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC10508329/)
and [intrinsic hand muscle attachments](https://teachmeanatomy.info/upper-limb/muscles/hand/).
Neither the extensor hood connections nor precise attachment areas have
been verified. Both inputs crossed the knuckle capsules and collateral
ligaments. The index also crossed adductor pollicis and digital arteries.
The ring crossed a lumbrical and the common flexor sheath.

## Candidates excluded from this release

**Deep arches.** To repeat the test, use the two right OBJs below from
the same revision, apply the muscle transform, join exact duplicate vertex
positions and round to five decimals. Both original hashes matched Git LFS.

| Original 4.3 surface | SHA-256 | Result after joining seams |
| --- | --- | --- |
| [Deep palmar arch, FJ2279](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/meshes/FJ2279_BP23376_FMA22839_Right%20deep%20palmar%20arch.obj) | `661b5264064dcabeef17ffe7fb22f1ceed3ae6f6e1e182c3cff8f2b860559fe8` | 870 vertices, 1,736 triangles. 68 vertices inside metacarpals 1, 2, 4 and 5, up to 1.481 mm. |
| [Deep palmar venous arch, FJ2281](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/meshes/FJ2281_BP23670_FMA22912_Right%20deep%20palmar%20venous%20arch.obj) | `3751a5164113bbcdc39537df5eb90072b50ae0e92812b5d5aef6b2eb5c3eeefd` | 973 vertices, 1,942 triangles. Joining 39 duplicate vertices resolved two apparent crossings at shared edges. No bone crossings. |

The two closed surfaces intersect each other in 199 triangle pairs. Both
crossed the superficial arch and flexor sheath. In central sections at
0.5 mm intervals, the artery lay deep to flexor digitorum superficialis
in all 29 samples that met that tendon group. It overlapped profundus in
13 of 24 samples. Its nearest sampled distances to the radial and ulnar
arteries were 1.80 and 12.57 mm. The single venous course stops 3.81 and
0.76 mm from the respective veins. Their connections and the
[paired venous anatomy](https://www.ncbi.nlm.nih.gov/books/NBK545377/)
remain unresolved. These files were kept only in local scratch storage.

**Palmaris brevis.** [Physiome workspace 968](https://models.physiomeproject.org/workspace/968)
provides a left muscle, revision `185bc97e4ffcb44e8a73ee97296d81cb494f0ca3`.
Sampling the exterior of its 12 tricubic Hermite elements gave a closed
482-vertex, 960-triangle surface. A reflected trial aligned through ten
intrinsic muscle landmarks crossed abductor digiti minimi and the palmar
aponeurosis. Its expected [superficial hypothenar position](https://pmc.ncbi.nlm.nih.gov/articles/PMC13021313/)
needs independent registration. [History](https://models.physiomeproject.org/workspace/968/@@shortlog)
identifies contributor `vickieshim`. The [licence page](https://models.physiomeproject.org/e/9e5/generated.neon/license_citation)
gives CC BY 3.0 for public repository content while leaving the individual
work's terms unspecified. Confirm the donor credit and applicable terms
before redistribution.

**Sesamoids and distal nerves.** In the [3,210-entry 4.3 inventory](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/MANIFEST.csv),
all eight named sesamoid records refer to feet. Named radial, median and
ulnar nerve trunks are left-sided. Some digital branches lack laterality.
No matching right-hand sesamoid or verified distal nerve continuation was
established from this inventory.

### Open3DModel right upper limb

The [native Blender download](https://caskanatomy.info/open3dmodelfiles/upper-limb/upper-limb-blender.zip)
and [GLB archive](https://caskanatomy.info/open3dmodelfiles/upper-limb/upper-limb-glb.zip)
provide additional **right-sided** candidates. The GLB archive contains one
file stamped 14 October 2026. Neither its metadata nor the native Blender
text inventory established redistribution terms. [Ana3D's attribution](https://ana3d.app/en/atlas/o3d-upper-limb/)
credits the Open3D project, Jan Kooloos, Eungyeol Lee and collaborators
under CC BY-SA 4.0 for a **July 2025** release. [AnatomyTOOL](https://anatomytool.org/)
was offline for migration at review. Confirm terms for these particular
files before redistribution.

Blender 5.3 measurements used the native file with SHA-256
`e3cbc0489dfbb84813cfc9c42144c760bc3f2f12e0fba0a9a5c92eb6230980c3`.
The exploratory fit used all five metacarpals, pisiform and hamate with
the similarity procedure above. Median nearest vertex distances by bone
ranged from 1.11 to 1.75 mm. The results below distinguish contacts within
Open3DModel from those after trial alignment to CRUS.

- **Palmaris brevis** (GLB mesh 326) is a closed surface with 1,447
  vertices, 2,890 triangles and no detected nonadjacent self-crossings.
  It crosses the native ulnar nerve, superficial palmar arch and abductor
  digiti minimi. After alignment, sampled depths reached 0.674 mm inside
  the atlas pisiform, 1.235 mm inside abductor digiti minimi and 2.215 mm
  inside the common flexor sheath. Its superficial position still needs
  review against the hypothenar fascia.
- **Hand sesamoids** (217) comprise four closed surfaces. After alignment,
  they crossed the first and fifth metacarpals by up to 0.115 and 0.125 mm.
  Their individual tendon and capsule relationships need verification.
- **Deep arches and nerves.** The artery (179) crosses its own second and
  fifth metacarpals and the venous group (355). The ulnar nerve (49)
  extends into the hand but intersects the native pisiform. A separate
  recurrent median branch is present. These observations do not establish
  continuous, anatomically registered pathways in CRUS.
