# Proposal

## Why

The project needs a minimal desktop-browser experience that connects computer-keyboard input with audible pitch and conventional music notation. Proving this core interaction first establishes a usable foundation without prematurely solving rhythm, recording, or persistence.

## What Changes

- Add a desktop-browser instrument controlled by a physical keyboard.
- Map `A`, `W`, `S`, `E`, `D`, `F`, `T`, `G`, `Y`, `H`, `U`, `J`, `K`, `O`, `L`, `P`, and `;` to every chromatic pitch from C4 through E5, in piano-style order: `A=C4`, `W=C#4`, `S=D4`, `E=D#4`, `D=E4`, `F=F4`, `T=F#4`, `G=G4`, `Y=G#4`, `H=A4`, `U=A#4`, `J=B4`, `K=C5`, `O=C#5`, `L=D5`, `P=D#5`, and `;=E5`.
- Play each mapped pitch with simple synthesized audio. Playback is monophonic: starting a note releases the previous note, and releasing the active key ends its sound.
- Trigger notes on keydown, ignore keyboard auto-repeat, and leave unmapped keys without effect.
- Display the active pitch as a quarter note on a treble staff, including accidentals and ledger lines where required.
- Replace the displayed note whenever another mapped key is pressed; do not retain or lay out note history.
- Exclude mobile and tablet interaction, tempo awareness, rhythmic inference, recording, persistence, staff scrolling, and multi-note notation from this MVP.

## Capabilities

### New Capabilities

- `keyboard-instrument`: Maps physical keyboard input to chromatic pitches and provides immediate, monophonic synthesized playback.
- `music-notation`: Displays the currently performed pitch using conventional staff notation, replacing the previous note on each new input.

### Modified Capabilities

None.

## Impact

- Introduces the initial browser application, including keyboard-event handling, synthesized audio, music-staff rendering, and supporting tests and build tooling.
- Adds dependencies for audio playback and music notation; concrete libraries and application architecture will be selected during design.
- No existing source code, public APIs, persisted data, or deployed systems are affected because the repository is currently greenfield.
