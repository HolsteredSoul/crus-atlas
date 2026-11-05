# Three structure-specific teaching samples

Prepared 2026-11-05. Proposed copy only; production metadata and geometry are unchanged. These are descriptions of typical anatomy, not validation of the source surfaces. The two muscle samples supply replacement values for existing description, origin, insertion and action fields. Cuboid needs bone-specific presentation rather than treating an articulation as a muscle insertion.

## Abductor hallucis — `abductor_hallucis`

**Description / where to look:** This muscle runs along the inner, or medial, edge of the sole, from the heel toward the great toe. “Hallux” means great toe. Follow this side of the foot to connect the muscle's name with its location. [UAMS anatomy table, abductor hallucis](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/)

**Origin:** Inner part of the heel bone's tuberosity, with attachments to the flexor retinaculum and plantar aponeurosis. [Loyola LUMEN](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/abhf.htm), [NCBI Bookshelf, Foot Muscles](https://www.ncbi.nlm.nih.gov/books/NBK539705/)

**Insertion:** Inner side of the base of the great toe's proximal phalanx, through the medial sesamoid complex. The proximal phalanx is the first of the great toe's two bones. [Loyola LUMEN](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/abhf.htm), [Texas Tech osteology table](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Function:** Moves the great toe away from the second toe and helps bend it at its base joint. These movements are called abduction and metatarsophalangeal flexion. It also helps support the inner longitudinal arch. [Loyola LUMEN](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/abhf.htm), [UAMS anatomy table](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/)

**Explore prompt:** Select the great toe's proximal phalanx, then return to this muscle. Can you explain why its attachment on the inner side fits its toe-spreading action?

**Atlas coverage note:** The muscle, `calcaneus`, `sesamoids`, `toe_1_proximal` and `plantar_aponeurosis` are catalogue entries. There is no separate flexor-retinaculum entry. Mentioning that attachment does not mean its geometry is shown. The disputed `superior_fibular_retinaculum` must not be used as its substitute. The audit confirms the muscle's GLB node and source-object name, not the precision of its attachment boundaries.

## Extensor digitorum brevis — `extensor_digitorum_brevis`

**Description / where to look:** A short toe-extensor muscle on the upper side of the foot. Its main bony origin is on the upper outer heel bone. In this atlas, the short extensor going to the great toe is listed separately as extensor hallucis brevis. [UAMS anatomy table, EDB/EHB rows](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/), [Texas Tech anatomy table](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Origin:** Upper outer surface of the calcaneus (heel bone). This is the main bony attachment. [Texas Tech anatomy table, EDB row](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Insertion:** Joins the extensor expansions of toes 2–4: tendon structures on the upper side of those toes, shared with the long toe extensor. [Texas Tech anatomy table](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html), [Loyola LUMEN](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/edbf.htm)

**Function:** Helps straighten toes 2–4. Compare it with the separately listed extensor hallucis brevis, which straightens the great toe. [Texas Tech anatomy table, EDB/EHB rows](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Explore prompt:** Find the short extensor on the foot, then select `edl_tendon`. These structures share a toe-extension task, but the long extensor starts in the leg. [UAMS anatomy table, EDL row](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/)

**Atlas coverage note:** `extensor_hallucis_brevis` and `edl_tendon` exist separately. There is no separately selectable extensor-expansion entry. The presence of a distal tendon surface does not establish complete, accurately resolved extensor-hood anatomy; the existing source review explicitly limits that claim in `docs/reviews/anatomical-references.md`. The insertion description teaches typical anatomy rather than promising every fine slip is visible.

**Editorial decision:** Loyola and UAMS describe a grouped EDB/EHB convention in some rows; Texas Tech separates them. Use toes 2–4 for CRUS's EDB entry because CRUS has a separate EHB ID. Do not copy a grouped “toes 1–4” action into both cards. The [44-limb EDB study](https://pubmed.ncbi.nlm.nih.gov/24179695/) is supplementary evidence that tendon patterns vary; no participant measurements are transferred to this mesh. Its abstract was available through search; full-text figures were not reviewed.

## Cuboid — `cuboid`

**Description / where to look:** Find this bone on the outer side of the midfoot, between the heel bone and the fourth and fifth metatarsals. It belongs to the lateral longitudinal arch. [Texas Tech osteology and topographic anatomy tables](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Articulations to explore:** Calcaneus behind it; fourth and fifth metatarsals in front. These are selected neighboring joints to learn first, not an exhaustive list of cuboid articulations. [Texas Tech osteology table](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html)

**Function / relationship:** Helps connect the heel to the outer forefoot. The fibularis longus tendon turns beneath the cuboid near its plantar groove. “Peroneus longus” is another name for fibularis longus. The tendon's exact position relative to the groove varies between healthy feet. [Texas Tech topographic table](https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html), [Choo et al., ultrasound of 20 asymptomatic feet](https://pubmed.ncbi.nlm.nih.gov/29637249/)

**Explore prompt:** Select `fl_tendon` and follow its course toward the inner forefoot. The cuboid is a turning landmark; the tendon continues to the medial cuneiform and first-metatarsal base. [UAMS anatomy table, fibularis longus row](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/)

**Atlas coverage note:** `calcaneus`, `metatarsal_4`, `metatarsal_5`, `fl_tendon`, `medial_cuneiform` and `metatarsal_1` are selectable. There is no separate calcaneocuboid-joint ID. This text describes an anatomical relationship; it does not add a joint mesh, prove tendon contact with the groove or imply that this static model represents normal motion.

**Presentation:** Show “Articulations” and “Function / relationships” for this bone. Do not put the articulation sentence under “Insertion / distal attachment.” Muscle origin/insertion language is inappropriate here.

## Source-use notes

- Medical-school sources are used for their identified normal-anatomy rows only. No clinical advice is imported from their older teaching tables.
- Choo's accessible PubMed abstract supports normal variability, not a precise groove-fit requirement for the model. Full-text images were not inspected.
- QUT pages for cuboid and EDB appeared in search, but direct fetches returned HTTP 403. They are not needed to support the final sample copy.
- Copy is original paraphrase. Preserve the Z-Anatomy / BodyParts3D attribution and CC BY-SA 4.0 notice for model assets. Literature references support teaching claims and must remain distinguishable from model provenance.
