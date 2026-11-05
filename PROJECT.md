# CRUS

## Mission
Build a static, interactive educational atlas of the right lower leg, ankle and distal knee, with searchable anatomy layers and clinical landmarks. The app is not a medical device or diagnostic/surgical tool.

## Definition of done
The requested structures are independently selectable under a stable metadata contract; layer controls, focus/presets, three explode modes and all requested clinical topics are implemented. A runnable Vite app, catalogue, conditions, model attribution and GLB replacement instructions are delivered. The user rejected the initial procedural stand-in; acceptance now requires source-derived anatomy and visual review.

## Non-goals
- No diagnosis, treatment protocols or surgical guidance.
- No backend, authentication, patient data or clinical measurements.
- No claim of clinically validated geometry or registered source scans.
- No detailed full-body anatomy, complete foot musculature or new roadmap features.

## Status — where we are
- **Phase:** 2 — Supplemented source atlas delivered; explicit anatomical gaps remain.
- **Last done:** On 2026-11-05, actively coordinated and integrated the four chats' second batch: richer referenced AH/EDB teaching, explicit partial-source lumbrical coverage, readable coverage/reference sections, integrity checks and synchronized GLB/editable-collection metadata. All 94 geometries and 25 markers are preserved; 20 clinical cards are unchanged. Plantar interossei was withheld after failed distal bony-interface review, with evidence and revival requirements recorded. PM independently passed preservation checks and eight browser cases; 11 project tests, the production build, 13 engineering browser checks, 12 visual layout cases and the three-card teaching journey passed. One NCBI Bookshelf citation presented an access challenge. First-batch mobile/keyboard/Focus repairs remain intact. See docs/pillars/BATCH2-ACCEPTANCE.md and docs/IMPROVEMENT-PLAN.md. Implementation and evidence are committed in b25b445.
- **Next action:** User authorized committing/pushing the completed changes and continuing the workflows on 2026-11-05. Publish the verified batch and monitor Pages; then coordinate the bounded mobile search/read/Locate flow across Engineering, Visual and Education, plus a read-only flexor-hallucis-brevis source review in Anatomy. No further plantar-interossei work without its recorded revival evidence. Existing anatomical gaps and independent validation/performance limits remain.
- **Synced to:** b25b445 — committed teaching, coverage, interaction fixes and pillar evidence. Push/Pages verification is pending at this status checkpoint. Publication uses the existing GitHub Pages workflow.

## Slips
- Treated procedural fallback permission as acceptable final anatomical quality; pursued publishing before visually verifying the model. User screenshots exposed the failure.
- Initial test assumed 15 clinical cards; actual 14 grouped cards cover the requested topics. Corrected the assertion and documentation.
- Clean rebuild exposed selected objects from other scenes and a Blender 5.2 scene-library copy crash. Restricted export to the active atlas scene and verified collection libraries instead.
- Initially stopped at pillar-session setup; the user clarified that PM must actively monitor, share working tooling and direct progress. Applied that workflow through the first verified batch.

## Stack
Vite 7, strict TypeScript, Three.js 0.180+, GLTFLoader/DRACOLoader, OrbitControls, GSAP, Lucide and a custom semantic HTML/CSS tree. Static app with bundled source-derived Draco GLB; no primitive fallback. No framework or server needed.

## Roadmap
- [x] **Phase 0 — Feasibility.** Dependencies obtainable; real GLB missing, explicitly authorized procedural fallback used.
- [x] **Phase 1 — Thin vertical slice.** Selectable 3D anatomy with detail card and controls.
- [ ] **Phase 2 — Fill out.** Controls, cards and source anatomy are integrated; user visual acceptance is pending.
- [ ] **Phase 3 — Harden.** Build and automated geometry/data/layout checks pass. Browser smoke checks pass; complete accessibility, independent anatomy and representative-device performance remain to validate.

The roadmap does not authorize additional work beyond the user's requested scope.
