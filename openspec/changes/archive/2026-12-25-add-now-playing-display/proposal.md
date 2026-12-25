# Proposal

## Why

The instrument gives no visual identification of played pitches, so its feedback is limited to sound and color cannot yet reinforce musical meaning. A lightweight now-playing display can teach note names and provide accessible release feedback without taking on the timing and engraving complexity of staff notation.

## What Changes

- Add a dark, responsive stage with a large central display of every currently sounding pitch.
- Show one note prominently and present chords as an adaptive group ordered from low to high.
- Use ABC-style letter case to distinguish octaves without numeric suffixes, keeping uppercase names for octave 4 and lowercase names for octave 5 alongside twelve stable pitch-class colors.
- Fade released labels for 500 ms without retaining the last chord or building a history trail, and show a subdued idle prompt when nothing sounds.
- Clear visual note activity on focus loss consistently with audio playback.
- Preserve the existing keyboard mapping, polyphonic synthesis, key filtering, and release behavior.
- Exclude staff notation, rhythm, measures, scrolling scores, performance recording, and mobile input from this change.

## Capabilities

### New Capabilities

- `now-playing-display`: Visual identification of currently sounding pitches, including chord layout, pitch-class colors, release transitions, and the idle state.

### Modified Capabilities

None.

## Impact

- Update page composition and styling in `src/page.ts`, `src/main.ts`, `index.html`, and a new stylesheet.
- Expose active-note snapshots from `src/instrument.ts` and connect them to the view through `src/app.ts` without changing the audio-player contract.
- Add view and integration coverage in `src/page.test.ts`, `src/instrument.test.ts`, and `src/app.test.ts`; retain the existing pitch and audio suites.
- Update `README.md` with the visual behavior.
- Use browser-native DOM and CSS capabilities with no new runtime dependencies.
