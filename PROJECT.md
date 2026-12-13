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
- **Last done:** On 2026-12-13, added 20 clinical cards with 21 surface markers to the 54-entry right forearm at `?model=forearm`. The [accuracy review](docs/reviews/FOREARM-ACCURACY.md) found muscle–bone overlap, incomplete extensor paths and wrist attachment gaps. Updated the affected structure notes without changing geometry. Verified the Blender collection, 16 tests, two production builds and [desktop and mobile browser flows](docs/FOREARM-PLAN.md#clinical-follow-up), including the leg explorer. Local only. No deployment to GitHub Pages or the owner-only CRUS Site.
- **Next action:** User review of the forearm overlays and accuracy findings. Pause before geometry changes, additional layers or publishing. Independent anatomical validation, physical-device testing, accessibility/lifecycle, performance and signed-in private Site review remain open. The plantar-interossei and FHB exclusions still apply.
- **Synced to:** 52445af — forearm clinical overlays and source anatomy audit.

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
