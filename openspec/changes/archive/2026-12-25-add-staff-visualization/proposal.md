# Proposal

## Why

The current labels make active pitches easy to read but do not show their positions in musical notation. An optional staff view can connect keyboard playing with staff reading while preserving the visualization players already know.

## What Changes

- Add a keyboard-accessible `Labels` / `Staff` switcher above the dark stage, defaulting to `Labels` on each page load and retaining the selection only for the current page session.
- Add a centered five-line treble staff covering the existing C4–E5 range, with D4 below the staff and one ledger line for C4 and C#4.
- Present simultaneous notes as a centered chord cluster, keeping distinct staff positions in one vertical column and using deterministic horizontal offsets only for notes sharing a position; keep every mapped pitch readable, including a seventeen-note chord.
- Render each note as a compact sphere with its existing pitch-class color, highlights and shading, and a dark case-based label such as `C`, `C#`, `c`, or `c#`.
- Reuse the fixed keyboard pitch spelling in the staff view. For example, the C-minor triad is displayed as `C D# G`; chord recognition and enharmonic respelling to `C Eb G` are deferred to a separate future change.
- Preserve independent 500 ms release fades and replay behavior in both views. Keep the empty staff visible with a subdued idle prompt when Staff is selected.
- Switch views without changing active notes, audio playback, keyboard mapping, or release behavior.
- Exclude rhythm, stems, measures, scrolling scores, performance history, persisted visualization preferences, and chord-aware enharmonic spelling.

## Capabilities

### New Capabilities

- `staff-visualization`: Selection and rendering of an alternative treble-staff view, including pitch placement, chord clustering, colored note circles, release transitions, and the idle state.

### Modified Capabilities

None.

## Impact

- Extend or decompose `src/page.ts` so the existing label view and new staff view share active-note snapshots and release lifecycle behavior.
- Update `src/style.css` for the selector, staff, chord layout, colored circles, responsive density, and reduced-motion behavior.
- Add focused staff and selector tests, retain the current label-view and integration coverage, and update `README.md` with the new option and fixed-sharp limitation.
- Reuse `KeyPitch`, MIDI ordering, pitch-class identities, and the existing controller subscription; no audio-contract changes, backend, persistence, or new runtime dependencies are needed.
