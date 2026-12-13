# CRUS

## Mission
Build a static, interactive educational atlas with separate right lower leg and right forearm models. Both have searchable anatomy layers and clinical landmarks. The app is not a medical device or diagnostic/surgical tool.

## Definition of done
The requested structures are independently selectable under a stable metadata contract; layer controls, focus/presets, three explode modes and all requested clinical topics are implemented. A runnable Vite app, catalogue, conditions, model attribution and GLB replacement instructions are delivered. The user rejected the initial procedural stand-in; acceptance now requires source-derived anatomy and visual review.

## Non-goals
- No diagnosis, treatment protocols or surgical guidance.
- No backend, authentication, patient data or clinical measurements.
- No claim of clinically validated geometry or registered source scans.
- No detailed full-body anatomy, complete foot musculature or new roadmap features.

## Status — where we are
- **Phase:** 2 — Supplemented source atlas delivered; explicit anatomical gaps remain.
- **Last done:** On 2026-12-13, cleared all 297 intersecting bone-related pairs in the editable forearm and verified zero intersections in all 3,975 bone-related pairs in the decoded GLB. Added index and ring palmar interossei to the existing group. Improved all 24 targeted muscle pairs, clearing 15. Re-registered the 21 markers. All 19 tests, both builds and desktop and mobile browser checks passed. See the [sessions, measurements and alternative sources](docs/FOREARM-OVERLAP-PLAN.md). The user authorized publication to master.
- **Next action:** Pause for review of the published forearm. Soft-tissue contacts remain, including the wrist capsule and radioscaphocapitate ligament. Review new source candidates for fit and reuse before adapting them. Independent anatomical validation, physical-device checks, performance and signed-in private Site review remain open. The leg’s plantar-interossei and FHB exclusions still apply.
- **Synced to:** 72a4ba9 — lower-arm contact correction, additional hand muscles and source review.

## Slips
- Treated procedural fallback permission as acceptable final anatomical quality; pursued publishing before visually verifying the model. User screenshots exposed the failure.
- Initial test assumed 15 clinical cards; actual 14 grouped cards cover the requested topics. Corrected the assertion and documentation.
- Clean rebuild exposed selected objects from other scenes and a Blender 5.2 scene-library copy crash. Restricted export to the active atlas scene and verified collection libraries instead.
- Initially stopped at pillar-session setup; the user clarified that PM must actively monitor, share working tooling and direct progress. Applied that workflow through the first verified batch.

## Stack
Vite 7, strict TypeScript, Three.js 0.180+, GLTFLoader/DRACOLoader, OrbitControls, GSAP, Lucide and a custom semantic HTML/CSS tree. Static app with two source-derived Draco GLBs loaded individually. No primitive fallback, framework or backend.

## Roadmap
- [x] **Phase 0 — Feasibility.** Dependencies obtainable; real GLB missing, explicitly authorized procedural fallback used.
- [x] **Phase 1 — Thin vertical slice.** Selectable 3D anatomy with detail card and controls.
- [ ] **Phase 2 — Fill out.** Controls, cards and source anatomy are integrated; user visual acceptance is pending.
- [ ] **Phase 3 — Harden.** Build and automated geometry/data/layout checks pass. Browser smoke checks pass; complete accessibility, independent anatomy and representative-device performance remain to validate.

The roadmap does not authorize additional work beyond the user's requested scope.
