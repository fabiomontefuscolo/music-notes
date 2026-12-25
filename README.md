# Keyboard Note Playback

A minimal desktop-browser instrument that maps computer-keyboard keys to chromatic pitches from C4 through E5. It uses independent synthesized Web Audio voices to play notes simultaneously and a dark visual stage to identify every active pitch.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in a desktop browser. Hold one or more mapped keys to see and hear their notes together. The central display orders simultaneous pitches from low to high and uses ABC-style letter case instead of numeric octave suffixes: uppercase labels such as `C` and `C#` are octave 4, while lowercase labels such as `c` and `c#` are octave 5. Twelve stable colors identify pitch classes, so `C` and `c` share a color while letter case distinguishes the octave.

Releasing a key stops only its note and fades its label for 500 ms (half a second) while the other held notes continue. After the final label fades, the display returns to its idle prompt rather than retaining the last chord. If the browser window loses focus, all active notes stop and their labels clear. Letter keys work in either case.

Simultaneous playback depends on the keyboard and browser delivering every key event. Some keyboards cannot report certain combinations because of ghosting or limited key rollover; try a different combination or keyboard if a chord does not register.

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
