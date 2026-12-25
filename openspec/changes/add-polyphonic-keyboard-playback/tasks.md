# Tasks

## 1. Polyphonic Playback

- [x] 1.1 Extend the fake audio context to create independent nodes, then add failing Web Audio tests for seventeen-key polyphony, fixed `1 / KEY_PITCHES.length` voice gain, pitch-specific release, continuous retrigger envelopes, and suspended-context retries; verify `npm test -- --run src/audio.test.ts` fails against the single-voice implementation.
- [x] 1.2 Add failing controller and browser tests for adding chord tones, releasing one of several held keys, ignoring inactive keyup and auto-repeat events, releasing every note on blur, and remaining silent when focus returns; verify the new cases in `src/instrument.test.ts` and `src/app.test.ts` fail against monophonic behavior.
- [x] 1.3 Implement the bounded per-key voice map and pitch-specific `noteOff` contract in `src/audio.ts`, preserving one lazy audio context and the existing envelopes; verify `npm test -- --run src/audio.test.ts` passes.
- [x] 1.4 Implement normalized active-key tracking and release-all behavior in `src/instrument.ts`, then update the blur wiring in `src/app.ts`; verify `npm test -- --run src/instrument.test.ts src/app.test.ts src/audio.test.ts` passes.

## 2. Player Guidance

- [x] 2.1 Update the page usage test and text in `src/page.ts`, and revise `README.md` to explain simultaneous notes, independent key release, focus-loss release, and keyboard-rollover limitations; verify `npm test -- --run src/page.test.ts` passes and the documented behavior matches the spec delta.

## 3. Integration Verification

- [x] 3.1 Run `npm run typecheck`, `npm test -- --run`, `npm run build`, and `openspec validate add-polyphonic-keyboard-playback --strict`; verify every command succeeds and manually confirm a three-key chord and independent key releases in the browser.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Update the `keyboard-instrument` Purpose to describe active notes rather than a single active note during archival, then verify the archived specification.
