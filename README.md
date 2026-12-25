# Keyboard Note Playback

A minimal desktop-browser instrument that maps computer-keyboard keys to chromatic pitches from C4 through E5. It uses synthesized Web Audio and plays one note at a time.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in a desktop browser. Hold a mapped key to play its note; release that key to stop. Starting another mapped key replaces the current note. Letter keys work in either case.

 |   Key  |   Pitch  |   Key  |   Pitch  |
 |   ---  |   ---    |   ---  |   ---    |
 |   A    |   C4     |   K    |   C5     |
 |   W    |   C#4    |   O    |   C#5    |
 |   S    |   D4     |   L    |   D5     |
 |   E    |   D#4    |   P    |   D#5    |
 |   D    |   E4     |   ;    |   E5     |
 |   F    |   F4     |        |          |
 |   T    |   F#4    |        |          |
 |   G    |   G4     |        |          |
 |   Y    |   G#4    |        |          |
 |   H    |   A4     |        |          |
 |   U    |   A#4    |        |          |
 |   J    |   B4     |        |          |

## Verify

```sh
npm run typecheck
npm test -- --run
npm run build
```

The production site is generated in `dist/`.
