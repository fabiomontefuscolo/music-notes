# Tasks

## 1. Shared visualization foundation

- [x] 1.1 Extract the current label renderer into `src/label-view.ts` and its MIDI-keyed release lifecycle into `src/note-elements.ts`, preserving the public page-view API; move the twelve palette declarations to shared pitch-marker styling and verify all existing page, app, and full-suite tests still pass without visual behavior changes.

## 2. Visualization selector

- [x] 2.1 Add failing page tests for the default Labels selection, native keyboard-accessible Labels/Staff buttons, pressed and hidden states, session-only selection, and listener cleanup; implement the selector and an initially empty staff container in `src/page.ts`, then verify `npm test -- --run src/page.test.ts` passes.

## 3. Staff visualization

- [x] 3.1 Add failing `src/staff-view.test.ts` cases for the five-line treble staff, E4/F5 boundaries, C4 ledger and D4 positions, E5 top space, D#4 fixed letter placement, case-based labels, exact accessible pitch names, and shared colors; implement the staff renderer and verify these tests plus the existing page tests pass.
- [x] 3.2 Add failing chord-layout cases for centered clusters, adjacent-note and same-position accidental collisions, stable layouts during fades, and all seventeen pitches; implement center-out collision slots and responsive staff metrics, then verify `npm test -- --run src/staff-view.test.ts` passes with no logical circle intersections.
- [x] 3.3 Add failing staff release, replay, idle, reduced-motion, focus-loss, and destruction tests; complete the shared lifecycle and staff styling, then verify the staff, page, instrument, and app suites pass with no leaked timers or post-destroy updates.
- [x] 3.4 Add failing app integration cases proving that switching to Staff and back with `A`, `E`, and `G` held displays `C`, `D#`, and `G` without adding, changing, or releasing audio voices; implement any missing wiring and verify `npm test -- --run src/app.test.ts` passes.
- [x] 3.5 Document the selector, staff placement, release behavior, session-only preference, and fixed-sharp `C D# G` limitation in `README.md`; verify the instructions match the implemented controls and keyboard mapping.

## 4. Integration verification

- [ ] 4.1 Run a clean locked installation, typecheck, the complete test suite, production build, and `openspec validate add-staff-visualization --strict` plus `openspec validate --specs --strict`; verify every command succeeds and generated dependency files have no unintended changes.
- [ ] 4.2 Serve the production artifact at root and repository-subpath URLs and run Chromium checks at 640 and 1280 CSS pixels: keyboard-only selection, unchanged 440 Hz playback where applicable, `C D# G` placement, independent fades, all-seventeen bounding-box separation, palette contrast, reduced motion, and zero browser errors or failed assets.
- [ ] 4.3 After the completed implementation is pushed to `main`, confirm its GitHub Pages run succeeds and repeat the selector, playback, chord-layout, and console-error readiness checks at the public `/music-notes/` URL.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied and verify the archived `staff-visualization` specification.
- When prioritized, create a separate change for chord-aware enharmonic spelling such as `C Eb G`; do not fold harmonic inference into this implementation.
