# Tasks

## 1. Active-Note Observation

- [x] 1.1 Add failing `src/instrument.test.ts` cases for an immediate empty snapshot, MIDI-sorted updates after out-of-order key presses, independent removal, no emission for ignored or empty transitions, release-all, fresh arrays, and unsubscription; verify `npm test -- --run src/instrument.test.ts` fails because observation is not implemented.
- [x] 1.2 Implement the typed subscription and immutable active-pitch snapshots in `src/instrument.ts` without changing `NotePlayer`; verify `npm test -- --run src/instrument.test.ts src/app.test.ts src/audio.test.ts` passes.

## 2. Now-Playing View and Styling

- [x] 2.1 Add failing `src/page.test.ts` cases for the idle prompt, retained usage and mapping content, natural and accidental labels, low-to-high chord ordering with reused unchanged elements, all seventeen labels, note-count density, and twelve pitch-class attributes shared across octaves; verify `npm test -- --run src/page.test.ts` fails against the static page.
- [x] 2.2 Implement the page view's keyed `update(notes)` rendering in `src/page.ts`, then add `src/style.css` with the dark stage, responsive typography and wrapping, secondary mapping details, twelve high-luminance pitch-class colors, and reduced-motion rules; add the dark theme color to `index.html` and verify `npm test -- --run src/page.test.ts` passes.
- [x] 2.3 Add failing fake-timer tests for the 120 ms release fade and removal, unchanged remaining chord tones, idle restoration, replay during fade, outgoing accessibility state, and `destroy()` cancellation; verify `npm test -- --run src/page.test.ts` fails before release handling exists.
- [x] 2.4 Implement release timers, replay cancellation, idle transitions, and idempotent view cleanup in `src/page.ts`; verify `npm test -- --run src/page.test.ts` passes and no test finishes with pending view timers.
- [x] 2.5 Update `README.md` and the on-page usage text to explain readable note and chord labels, pitch-class colors, release fades, and the idle prompt; verify the documented behavior matches `src/page.test.ts` and contains no note-history or staff-notation claims.

## 3. Browser Integration

- [x] 3.1 Add failing `src/app.test.ts` integration cases using the real page view for mapped keydown, chord updates, independent keyup, blur, ignored repeat/modifier/unmapped input, and cleanup preventing later view updates; verify `npm test -- --run src/app.test.ts` fails because the binding does not connect an observer.
- [x] 3.2 Add the optional view observer and subscription cleanup in `src/app.ts`, compose the view and binding in `src/main.ts`, and import the stylesheet; verify `npm test -- --run src/app.test.ts src/instrument.test.ts src/page.test.ts` passes and existing audio assertions remain unchanged.

## 4. Integration Verification

- [x] 4.1 Run `npm run typecheck`, `npm test -- --run`, `npm run build`, `openspec validate add-now-playing-display --strict`, and `openspec validate --specs --strict`; verify every command succeeds.
- [x] 4.2 Exercise the built app in a real Chromium browser at wide and narrow desktop sizes; verify idle, single accidental, reversed-input chord, independent release, replay during fade, blur, synthetic seventeen-note layout, pitch-class colors, reduced motion, and no console errors or overlapping labels.

## 5. Accessibility Refinements

- [x] 5.1 Update `src/page.test.ts` and `src/app.test.ts` with failing expectations for case-based octave labels, seventeen labels from seventeen inputs, independent `C`/`c` lifecycles in both keyup orders, and exact 500 ms fade boundaries; verify both test commands fail against the current numeric-octave 120 ms behavior.
- [x] 5.2 Implement case-based pitch labels in `src/page.ts` and the 500 ms transition in `src/style.css` without changing MIDI-keyed identity, audio, or octave-specific mapping content; verify `npm test -- --run src/page.test.ts src/app.test.ts` passes.
- [x] 5.3 Update `README.md` and on-page usage text for uppercase octave-4 labels, lowercase octave-5 labels, and the half-second fade; verify the documented central display has no numeric octave suffixes and the keyboard mapping remains unchanged.
- [x] 5.4 Run `npm run typecheck`, `npm test -- --run`, `npm run build`, and both strict OpenSpec validations, then exercise the built app in Chromium at wide and narrow desktop sizes; verify case-based labels, independent octave lifecycles in both keyup orders, the 500 ms computed fade, seventeen non-overlapping labels from seventeen inputs, reduced motion, and no console errors.
