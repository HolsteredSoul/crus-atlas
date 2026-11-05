---
name: improvement-programme
description: Four dedicated pillar chats coordinate visual, educational, anatomical and engineering improvements
metadata:
  type: project
---

On 2026-11-05 the user requested a project manager and individual sessions to
improve the app's beauty, educational value, accuracy and detail, and confirmed
Blender is available. The four CRUS workstreams are visual design/usability,
education/discovery, anatomy accuracy/depth, and engineering/accessibility.

**Why:** Interface, teaching and anatomy improvements share contracts and files;
independent sessions need explicit ownership and common acceptance criteria.

**How to apply:** Read `docs/IMPROVEMENT-PLAN.md` for the roster, current assignment,
report ownership and acceptance gates. The first assignment is evidence gathering
and implementation-ready tickets; the manager coordinates subsequent file ownership.
The user explicitly requires active PM monitoring and direction, including sharing
working tooling across the pillar chats. Read compact chat status snapshots, resolve
blockers, review evidence and assign bounded follow-ups instead of stopping after
session creation. The user authorized sending these directions to the chats on
2026-11-05. The installed local browser workflow is documented in
`docs/pillars/BROWSER-WORKFLOW.md`.

Only the anatomy chat operates live Blender in kickoff. Existing rejected anatomy
approaches and source-registration requirements remain in force. The manager owns
shared status updates; pillar chats write their assigned reports.

Batch 2 established optional `teachingReferences` and `coverage` fields in the
catalogue and inspector. Teaching evidence is distinct from geometry provenance;
typical anatomy is distinct from model completeness. Catalogue changes must also
synchronize exported GLB and editable-collection metadata. Metadata-only work
preserves geometry and markers and proves that preservation before updating a
registration fingerprint. See `docs/pillars/BATCH2-ACCEPTANCE.md`. The reviewed
plantar-interossei candidate failed its attachment gate and remains withheld;
the rejection and revival requirement are in `rejected-approaches.md`.

Batch 3 keeps the responsive panels nonmodal and centralizes transitions in
`src/main.ts`: only one overlay, occluded controls inert, visible focus on entry
and breakpoint changes, Escape closes first, and Locate/return retains clinical
context. Record scroll only from visible clinical content and restore it after
showing the panel. The FHB pair remains evidence-only/withheld under the rejection
ledger; no geometry or teaching metadata changed in this batch.
