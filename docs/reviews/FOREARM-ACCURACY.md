# Right forearm accuracy and coverage

**Baseline at `52445af`.** The measurements below describe the original
54 selections. See the [correction plan and final checks](../FOREARM-REPAIR-PLAN.md)
for the expanded 148-selection model. The linked JSON reports and collection
are regenerated on export. Use the baseline revision to reproduce the original
numbers and original marker positions.

**13 December 2026 · Technical review.** The 54 selections cover the principal
forearm bones and muscles and the hand skeleton in a consistent right-sided
pose. They support teaching gross location and course. **Fine attachment
boundaries, tissue separation and nerve paths remain unverified.** Several
muscle surfaces extend inside bones. The clinical markers identify regions
on unchanged surfaces. They cannot establish the shape or extent of an injury.

## What is present

| Check | Result |
| --- | --- |
| Skeleton | Radius, ulna, a cropped distal humerus, eight carpals, five metacarpals and 14 phalanges make 30 selections. The thumb has two phalanges. Accessory bones and sesamoids were outside this count. Compare [OpenStax upper limb bones](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb). |
| Forearm muscles | All eight anterior and 12 posterior names in the two-group inventory are present, counting anconeus and brachioradialis with the posterior group. Four pairs of source heads are grouped under their parent muscles. This classification describes the layer menu. Other descriptions distinguish a lateral group. See [forearm muscles](https://www.ncbi.nlm.nih.gov/sites/books/NBK536975/?report=printable), [forearm layers](https://www.ncbi.nlm.nih.gov/books/NBK544512/) and [ultrasound anatomy of the compartments](https://pmc.ncbi.nlm.nih.gov/articles/PMC8630951/). |
| Support | Interosseous membrane, annular ligament of the radius and two wrist retinacula. The grouped selections retain source tendon and cartilage surfaces. Individual slips, sheaths and ligament complexes are incomplete or unavailable for selection. |
| Pose | In atlas millimetres the radius centre lies lateral to the ulna (X −5.77 versus +22.57), the thumb tip lies lateral to the little finger, and the flexor retinaculum lies anterior to the extensor retinaculum (Z +23.62 versus +7.19). The humeral cut at Y 535 leaves the retained muscles below it. These are orientation checks only. |

## What the surfaces show

The [measurement file](../../assets/review/forearm-accuracy.json) records a
screen of every muscle and support against named structures. Attachment
expectations come from the [UAMS upper limb tables](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-upper-limb/).
All distances below are model millimetres. A small distance or an intersection
cannot verify a footprint. A gap may reflect an unrepresented connective
tissue or an indirect attachment.

| Region | Model evidence and teaching limit |
| --- | --- |
| Finger extensors | Extensor digitorum intersects the middle phalanges of digits 2–5. Its nearest sampled distances to the distal phalanges are 15.47, 23.15, 21.04 and 11.05 respectively, with no intersections there. Extensor indicis reaches the index distal phalanx. Avoid tracing complete extensor expansions from the common extensor mesh. |
| Extensor digiti minimi | The most distal vertex lies at Y 74.46. The surface intersects the fifth proximal phalanx and extensor digitorum, with a sampled gap of 25.65 to the middle phalanx. Some points lie as much as 2.72 inside the proximal phalanx. Its continuation beyond the knuckle cannot be established from this selection. |
| Extensor carpi ulnaris | Both source heads form one selection. The grouped mesh reaches metacarpal 5, but the ulnar head has 373 faces labelled “Trapezius” and 209 labelled “Tendon”. The labels leave tissue identity uncertain. Sampled vertices extend up to 5.24 into the ulna and 2.06 into the triquetrum. Avoid inferring a precise attachment or a free gliding surface. |
| Wrist flexors | Flexor carpi ulnaris intersects the pisiform, hamate and fifth metacarpal. Distal tissue is grouped, and the pisohamate and pisometacarpal ligaments have no separate selections. Proximally, 132 sampled vertices lie inside the ulna, the deepest by 6.60. Flexor carpi radialis reaches metacarpal 2 but has a 6.09 sampled gap to metacarpal 3. A third-metacarpal slip cannot be demonstrated. |
| Long finger flexors | Superficialis reaches all four middle phalanges and profundus reaches all four distal phalanges. Superficialis vertices extend 1.74–2.07 inside the middle phalanges at their deepest samples. Teach the difference in level without claiming validated individual insertions. |
| Wrist retinacula | Neither surface intersects a bone. The flexor sheet has sampled gaps of 6.45, 3.51, 0.38 and 3.78 to the scaphoid, trapezium, pisiform and hamate. The two retinacula intersect one another. Use them for orientation only. The [four transverse ligament footprints](https://pubmed.ncbi.nlm.nih.gov/23537443/) and [six dorsal compartments](https://pmc.ncbi.nlm.nih.gov/articles/PMC4579750/) are not reproduced separately. |

The triangle screen flagged 89 bone–muscle pairs, 51 muscle–muscle pairs and
28 bone–bone pairs. These counts include tissue boundaries and articular
surfaces. They do not count independent anatomical errors. The enclosed
vertices above establish geometric overlap in the saved model. Changing
source attachments would require independent anatomical evidence.

## Omitted layers and clinical markers

The source has **31 sampled, unselected objects** with evaluated surfaces.
These include median, ulnar and radial nerves and branches, radial and ulnar
arteries, cephalic and basilic veins, antebrachial fascia, palmar aponeurosis,
elbow capsule and collateral ligaments, selected wrist ligaments, the distal
radioulnar disc, wrist tendon sheaths and intrinsic hand muscles. Their
polygon counts and Y ranges appear under `notSelected`. Some run beyond
the crop, while the main radial nerve ends near the elbow and separate
branch objects continue distally. The scapholunate ligament has only six
evaluated polygons. Availability alone gives no assurance of coverage or
placement. Compare [forearm nerves and vessels](https://www.ncbi.nlm.nih.gov/sites/books/NBK554514/).

An independent proximity check compares selected marker centres to
neighbouring triangles, including omitted Z-Anatomy structures in the same
coordinate frame. The carpal tunnel marker is **on the roof**, 8.43 from the
source median nerve. The pronator marker is 1.11 from that nerve. The cubital
marker is 2.69 from the ulnar nerve and the supinator marker is 3.31 from the
deep radial branch. Both De Quervain markers lie within 1 of the omitted
first-compartment sheath. The ring-finger marker lies 0.14 from the deep
flexor. These are spatial checks, without clinical distance thresholds.
See [surface registrations](../../assets/review/forearm-clinical-registration.json).

## Reproduction and limits

With the [pinned source](../../assets/source.json) in
`output/review/source/Z-Anatomy.blend`, run this from the repository root
in Blender 5.3. The [audit script](../../scripts/audit-forearm.py) rewrites
only the review JSON.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/audit-forearm.py
```

- The audit compared 58 evaluated right-side source objects with the
  [editable collection](../../assets/generated/right-forearm.blend). All
  92,770 saved polygons away from the humeral cut matched the registered
  source coordinates, independent of vertex order and winding. The other
  58 saved polygons touch the cut or form its cap. The GLB checks cover
  membership, laterality, position bounds and a binary payload fingerprint.
  Triangle measurements use the editable collection before Draco compression.
- The initial comparison exposed a one-face difference in extensor carpi
  radialis longus. In a separate Blender reproduction, `Mesh.validate()`
  removed one of two opposing copies of the same isolated tendon triangle.
  The surviving 0.026 mm² triangle accounts for the only three open edges.
  It shares no vertices with the main surface. No geometry was repaired.
- For each target the script queries every vertex against the opposite
  triangle surface in both directions. The smallest sampled distance is
  an upper bound on true minimum separation. Triangle intersections are
  tested independently. Enclosure requires a closed bone edge check and odd
  hit counts on three oblique rays from a muscle vertex more than 0.01 mm
  from the surface. The deepest samples understate or equal the maximum
  over the tested shapes, subject to numerical and mesh artefacts.
- This review checks the source against the export and published anatomy
  descriptions. No independent scan registration, dynamic testing or
  clinical validation was performed.
