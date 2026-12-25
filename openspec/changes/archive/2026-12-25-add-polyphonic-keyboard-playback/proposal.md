# Proposal

## Why

The keyboard instrument currently retunes a single voice whenever another mapped key is pressed, so the newest note silences the previous one. This prevents players from sustaining simultaneous pitches and makes chords impossible.

## What Changes

- **BREAKING**: Replace monophonic playback with independent, simultaneous playback for all held mapped keys.
- Release only the note associated with a released key while preserving every other held note.
- Release all active notes and clear held-key state when the browser window loses focus.
- Preserve the existing chromatic mapping, tuning, keyboard auto-repeat handling, shortcut-modifier rules, and browser audio unlock behavior.
- Control the combined output level so simultaneous notes do not overload the audio output.
- Update user-facing usage text and playback tests to describe and verify chords.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `keyboard-instrument`: Replace the single-active-note lifecycle with independent per-key playback, release, and focus-loss behavior.

## Impact

- Changes the controller and Web Audio playback architecture in `src/instrument.ts` and `src/audio.ts`, including their internal note-player interface.
- Updates browser wiring in `src/app.ts` to release all active notes on focus loss.
- Expands audio and controller test support from one voice to multiple independent voices.
- Updates the usage text in `src/page.ts` and `README.md`.
- Requires no music-notation behavior, new external service, or additional dependency.
