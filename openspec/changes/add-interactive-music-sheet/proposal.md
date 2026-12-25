# Proposal

## Why

The audio-only `add-keyboard-note-playback` change establishes the core keyboard interaction independently. This follow-up adds conventional music-notation feedback so players can connect each sounding pitch with its written representation without mixing playback and rendering concerns in v0.

## What Changes

- Build on the completed `add-keyboard-note-playback` change, reusing its key mapping, synthesized playback, and note lifecycle without changing their behavior.
- Display the active pitch as a quarter note on a treble staff, including accidentals and ledger lines where required.
- Replace the displayed note whenever another mapped key is pressed; do not retain or lay out note history.
- Remove the note from the staff when the active key is released or the browser window loses focus, leaving no pitch displayed while the instrument is silent.
- Exclude mobile and tablet interaction, tempo awareness, rhythmic inference, recording, persistence, staff scrolling, multi-note notation, and changes to keyboard playback from this follow-up.

## Capabilities

### New Capabilities

- `music-notation`: Displays the currently performed pitch using conventional staff notation, replacing or clearing the note as playback changes.

### Modified Capabilities

None.

## Impact

- Depends on `add-keyboard-note-playback` being completed before implementation begins.
- Extends the v0 browser application with music-staff rendering and supporting tests while reusing its keyboard and audio architecture.
- Adds a music-notation dependency if needed; the concrete renderer and integration design will be selected during design.
- Does not introduce new keyboard-input, audio-playback, persistence, or deployed-system behavior.
