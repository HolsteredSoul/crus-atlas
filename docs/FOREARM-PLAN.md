# CRUS right forearm delivery plan

This plan records the first two deliveries. The [repair and expansion plan](FOREARM-REPAIR-PLAN.md)
supersedes their coverage limits and records the current clinical placements.

Keep the 94-entry leg at the default address and make the right lower arm a
separate model at `?model=forearm`. Both belong to the same atlas. The forearm
extends from a cropped distal humerus to the fingertips so the learner can
follow the long muscles through the wrist. The hand supplies skeletal context.
The first delivery covered anatomy. The [clinical follow-up](#clinical-follow-up)
added overlays and checked the model. Intrinsic hand muscles, neurovascular
dissection and changes to the deployed sites remain outside this work.

## Sessions and agents

| Session | Agent and responsibility | Deliverable and handoff |
| --- | --- | --- |
| Delivery and integration, this project chat | Lead | Pin the source, own `assets/forearm.json`, Blender extraction, shared types, layout, interface, plan, attribution and release checks. Resolve issues from both reviews. |
| [Anatomy review](codex://threads/01a26ea7-7b1d-75a3-9e61-2376ee0d0a5b) | Source reviewer | Independently inspect right-side membership, source geometry and limits. Report omissions and risks to the lead before acceptance. |
| Teaching, parallel agent session | `teaching` | Turn the reviewed IDs into `src/forearm.ts` with sourced structure notes, actions, attachments and limits. Hand off to export. |
| Rendering, parallel agent session | `viewer` | Own `src/model.ts` and `src/viewer.ts`. Validate only the selected catalogue, preserve the leg camera and frame the elbow, wrist and hand. |
| [Interaction review](codex://threads/01a26ea7-6b03-77b2-94a2-27175eec1f76) | Interaction reviewer | Identify region leakage, keyboard and mobile hazards. Give the lead browser checks for both regions. |
| Model tests, parallel agent session | `contract_tests` | Own `tests/forearm.test.ts`. Compare the shipped file with its registry, provenance, geometry and catalogue. Reject partial or swapped models. |

## Order and acceptance

1. **Source.** Start from `e0150b7`. Check the local Z-Anatomy SHA-256 against
   `assets/source.json`, inspect evaluated surfaces, map each source object once
   and check the proposed crop against the highest retained muscle.
2. **Parallel implementation.** Freeze IDs for teaching and tests. Use the
   measured bounds for the camera and section plane. Keep the selector visible
   on narrow screens. Give each region its own URL, search, help, presets and
   model state. Load only its GLB.
3. **Geometry and integration.** Review full and close-up renders. Preserve
   source registration, mixed tissue colours and attribution. Write a separate
   GLB, manifest and editable collection. Read the collection back in Blender.
4. **Acceptance.** Run tests and production build, inspect desktop and mobile
   captures, switch both ways, check selection, layers, clipping, camera and
   explosion, and exercise a leg clinical overlay. Confirm the leg GLB checksum
   is unchanged. Report gaps and leave visual acceptance to the user.

## Initial results on 2026-12-13

The two review sessions and three implementation agents completed their
assignments. The lead checked the results and integrated the model locally.
User visual acceptance and independent anatomical review remain open.

| Check | Evidence |
| --- | --- |
| Source and pose | The pinned file matched. All 58 right-side source objects had evaluated surfaces. Grouping four pairs of muscle heads leaves 54 selectable entries. A single translation and unit conversion preserve registration. Source Z 1233 mm becomes atlas Y 535 mm at the capped humeral cut, above brachioradialis at approximately 1209 mm in the source. |
| Blender 5.3 | Reviewed [full view](reviews/images/blender-forearm-full.png), [wrist](reviews/images/blender-forearm-wrist.png) and [elbow](reviews/images/blender-forearm-elbow.png). The initial [GLB](../public/models/right-forearm.glb) was 495,812 bytes. The [manifest](../public/models/forearm-manifest.json) accounts for 92,828 polygons before triangulation. Reopening the [collection](../assets/generated/right-forearm.blend) verified geometry, colours, visibility and metadata. The follow-up traced the duplicate triangle to source geometry before Blender validation. |
| Automated checks | All 14 tests passed. They include swapped and incomplete models, teaching metadata, laterality, source membership, compartment movement and the existing leg registration checksum. TypeScript and Vite built successfully at the relative base and Vite also built at `/crus-atlas/`. The Three.js chunk still triggers Vite's size warning. |
| Chromium 153 | Reviewed [desktop](reviews/images/forearm-desktop.png) and [mobile hand](reviews/images/forearm-mobile-hand.png) captures. Switching, reloading and browser Back selected the expected GLB. Search excluded tibia in the forearm. Canvas picking selected brachioradialis. Tested all seven views, isolate, focus, restore, muscle visibility, clipping, all three explode modes and leg clinical Locate/return. Fixed a label clipped on narrow screens and checked it again at 390 × 844. No page errors or failed local responses. These were browser viewport checks, without physical-device testing or a performance benchmark. |

## Coverage limits

The four supporting selections are the forearm interosseous membrane, the
annular ligament of the radius and both wrist retinacula. The source tendon
and cartilage regions stay with their parent muscles and bones. There are no
separate tendon slips, sheaths or comprehensive joint ligaments. The source
for extensor digiti minimi ends near the little-finger knuckle. One material on
the ulnar head of extensor carpi ulnaris is named “Trapezius”. The model
retains the registered object and flags the discrepancy in its teaching note.
No inferred surfaces were added. The source geometry, fine attachments and
intersections have not been clinically validated.

Teaching references are linked per entry in [the catalogue](../src/forearm.ts).
They include [OpenStax upper limb bones](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb)
and [UAMS upper limb muscles](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-upper-limb/).
See [source credits](../public/models/ATTRIBUTION.txt) and the [rebuild instructions](../README.md#right-forearm).

## Clinical follow-up

On 13 December 2026 the user requested clinical overlays matching the leg and
an accuracy and completeness check. Three parallel agents and the lead
completed the following work locally.

| Session | Owner | Result |
| --- | --- | --- |
| Elbow and forearm | `teaching` | [Ten sourced cards](../src/forearm-proximal.ts) with landmarks, imaging notes, look-alikes and limits. |
| Wrist and hand | `viewer` | [Ten sourced cards](../src/forearm-distal.ts) including paired tendon markers for De Quervain. |
| Accuracy and coverage | `contract_tests` | [Source comparison and measurements](reviews/FOREARM-ACCURACY.md) covering pose, membership, attachments, intersections and omitted structures. |
| Integration and verification | Lead | Registered [21 markers](../assets/review/forearm-clinical-registration.json), integrated the shared explorer, repeated the audit and updated the affected anatomy notes. The new 496,168-byte GLB retains the original binary geometry data. |

All 16 tests passed. Production builds succeeded at the relative base and
`/crus-atlas/`. Chromium 153 displayed [all 20 marker views](reviews/images/forearm-clinical-grid.png).
Checks covered the three filters, [desktop notes](reviews/images/forearm-clinical-desktop.png),
related structures, resetting, restoring the hidden membrane and
[mobile Locate](reviews/images/forearm-clinical-mobile.png) at 390 × 844.
Returning to the card preserved the scroll position. Switching back to
the leg restored its own cards and Locate flow. There were no page errors
or failed local responses. These checks do not establish clinical accuracy.
