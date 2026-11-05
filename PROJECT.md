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
- **Last done:** On 2026-11-05, committed/published the teaching and interaction batches (b25b445), then completed and published mobile Search/read/Locate/return improvements (c1dd0e6). All four chats finished their bounded assignments. Batch 3 passed 37 Engineering browser checks, 14 independent PM cases, 11 tests/build and independent educational/visual checks. Both implementation deployments succeeded; PM verified the public mobile flow and unchanged live GLB. All 94 geometries, 25 markers and 20 clinical cards are preserved. FHB remains withheld after source review. See docs/pillars/BATCH3-ACCEPTANCE.md.
- **Next action:** User review of the published app; pause before another refinement or anatomy candidate. Existing accessibility/lifecycle, physical-device, representative-performance and independent anatomical validation work remains open. Plantar-interossei and FHB revival requirements are recorded in memory/rejected-approaches.md; neither is an accepted model addition.
- **Synced to:** c1dd0e6 — latest implementation commit reflected here, published successfully through the existing GitHub Pages workflow. This status/publication-evidence update follows that commit; it does not name its own status commit.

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
