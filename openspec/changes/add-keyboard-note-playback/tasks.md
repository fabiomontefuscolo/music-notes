# Tasks

## 1. Application scaffold

- [x] 1.1 Initialize a vanilla TypeScript/Vite browser app with npm scripts, HTML entry point, Vitest DOM test setup, and ignore rules; verify `npm install` and the initial `npm run build` succeed.

## 2. Pitch model

- [x] 2.1 Add failing exhaustive tests for all 17 key-to-pitch mappings and twelve-tone equal-temperament frequencies, including H=A4=440 Hz, then implement the ordered mapping and frequency calculation and verify the tests pass.

## 3. Playback core

- [ ] 3.1 Test-first the Web Audio boundary for lazy context creation, suspended-context resume, rejected-resume handling, note frequency, gain attack/release, and one persistent oscillator; implement the adapter and verify its tests pass using only an AudioContext test double.
- [ ] 3.2 Add failing controller tests for second-key note replacement, active-key release, and inactive-key release, then implement active-key ownership with the real pitch model and audio adapter and verify the tests pass.

## 4. Browser interaction

- [ ] 4.1 Add failing DOM-level tests for mapped keydown/keyup, letter-case normalization, auto-repeat, unmapped keys, Ctrl/Meta/Alt filtering, audio unlocking, and window blur; wire the real controller and audio adapter to browser events and verify the tests pass.
- [ ] 4.2 Add the minimal page and README usage instructions from the shared key mapping, including development and test commands; verify the documented commands work and the page presents no notation or note-history UI.

## 5. Integration verification

- [ ] 5.1 Run `npm run typecheck`, `npm test -- --run`, and `npm run build`; verify all complete without errors.
- [ ] 5.2 Manually exercise the built app in a desktop browser; verify audible note start/stop, all mapped pitches, monophonic replacement, held-key repeat behavior, and silence after focus loss, with no unhandled browser-console errors.
