# Proposal

## Why

The project needs to prove its smallest useful interaction—computer-keyboard input producing the intended audible pitch—before adding music notation. An audio-only v0 keeps playback, focus, and browser audio behavior independently testable and gives the interactive sheet a stable foundation.

## What Changes

- Add a minimal desktop-browser instrument controlled by a physical keyboard.
- Map `A`, `W`, `S`, `E`, `D`, `F`, `T`, `G`, `Y`, `H`, `U`, `J`, `K`, `O`, `L`, `P`, and `;` to every chromatic pitch from C4 through E5, in piano-style order: `A=C4`, `W=C#4`, `S=D4`, `E=D#4`, `D=E4`, `F=F4`, `T=F#4`, `G=G4`, `Y=G#4`, `H=A4`, `U=A#4`, `J=B4`, `K=C5`, `O=C#5`, `L=D5`, `P=D#5`, and `;=E5`.
- Play each mapped pitch with simple synthesized audio. Playback is monophonic: starting a note releases the previous note, and releasing the active key ends its sound.
- Trigger notes on keydown, ignore keyboard auto-repeat, and leave unmapped keys without effect.
- Stop the active note when browser focus is lost so sound cannot become stuck.
- Exclude music notation, mobile and tablet interaction, tempo awareness, rhythmic inference, recording, persistence, staff scrolling, and polyphonic playback from this v0.

## Capabilities

### New Capabilities

- `keyboard-instrument`: Maps physical keyboard input to chromatic pitches and provides immediate, monophonic synthesized playback.

### Modified Capabilities

None.

## Impact

- Introduces the initial browser application, including keyboard-event handling, synthesized audio, and supporting tests and build tooling.
- Adds application tooling as needed; audio playback can use the browser's native Web Audio API without a music-notation dependency.
- No existing source code, public APIs, persisted data, or deployed systems are affected because the repository is currently greenfield.
- Establishes the playback capability consumed by the subsequent `add-interactive-music-sheet` change.
