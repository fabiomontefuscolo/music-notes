# Design

## Context

See `proposal.md` for motivation and `specs/staff-visualization/spec.md` for the behavior contract.

`renderInstrumentPage` currently owns the label renderer, MIDI-keyed note elements, release timers, and idle state. `bindKeyboardInstrument` already sends every accepted active-note snapshot to the page and does not need to know how the page presents it. `KeyPitch.name` supplies fixed sharp spelling and octave, while `midi` supplies identity, chromatic ordering, and pitch-class color.

## Goals / Non-Goals

**Goals:**

- Preserve the existing `InstrumentPageView.update()` / `destroy()` boundary and leave keyboard and audio wiring unchanged.
- Share note identity and release behavior between visualizations without duplicating timers.
- Derive staff geometry entirely from canonical pitch data and keep dense chord layout deterministic.
- Use semantic browser-native content with no notation library, downloaded font, canvas, or runtime dependency.

**Non-Goals:**

- Do not create a general notation engraving engine or infer harmony, rhythm, key signatures, or enharmonic context.
- Do not add persisted settings, keyboard shortcuts for view selection, or a third rendering mode.
- Do not change the existing label layout beyond moving shared behavior and color definitions into reusable pieces.

## Decisions

### Compose two mounted renderers behind native selector buttons

Keep `src/page.ts` as the composition root and extract the current label renderer into `src/label-view.ts`. Add `src/staff-view.ts` and a shared `src/note-elements.ts` reconciler. The public page view continues to accept active-note snapshots and forwards each snapshot to both renderers.

Both views remain mounted, and the inactive view receives the `hidden` attribute. This preserves each view's note elements and remaining fade time during switches while keeping hidden content out of accessibility and layout. The small maximum of seventeen active notes makes dual updates cheaper than rebuilding views or adding a separate state store.

Use a labeled group containing native `Labels` and `Staff` buttons with `aria-pressed` state. Native Tab, Enter, and Space behavior supplies keyboard access without adding global shortcuts. Selection changes only visibility and pressed states; it never calls the instrument controller. Each page render starts with Labels, and no storage API is used. `destroy()` removes selector listeners and destroys both renderers.

Alternatives considered: mounting only the selected renderer would interrupt outgoing fades and require state transfer; a `<select>` would be serviceable but less direct for two options; a keyboard shortcut would add avoidable interaction with the playing surface.

### Extract one MIDI-keyed release reconciler

Move the existing map of note elements and release timers into `src/note-elements.ts`. It creates or reuses elements, sorts them by MIDI, marks missing pitches released and accessibility-hidden, cancels removal on replay, and removes elements after 500 ms. Each renderer supplies note creation and layout callbacks for updates and timer-driven removals.

Include active and fading notes in staff collision layout until each outgoing element is removed. Thus a releasing chord tone does not immediately reflow its neighbors. Both renderers use the same active and rendered counts to control their idle prompts. Reduced-motion mode removes visual transitions but retains the same logical cleanup timing.

Alternatives considered: independent staff and label timer implementations could drift; keeping released pitches in controller snapshots would misrepresent playback and create history semantics.

### Derive vertical position from the fixed pitch name

Parse the letter and octave from `KeyPitch.name`, ignoring `#` for vertical placement. Convert them to a diatonic index with C=0 through B=6 and seven steps per octave. Relative to E4, each diatonic step is half a staff-line spacing:

```text
staffStep = diatonicIndex(pitch) - diatonicIndex(E4)
y = bottomLineY - staffStep * lineSpacing / 2
```

This puts C4 at step -2, D4 at -1, E4 at 0, F5 at 8, and E5 at 7. D#4 therefore remains at D4's position, directly implementing the fixed-spelling contract without chord analysis. C4 and C#4 receive ledger marks; no other mapped pitch needs one.

Render five staff lines and the treble-clef identifier with browser-native HTML/CSS. Keep note circles as ordinary semantic spans above the lines, with exact scientific pitch names available to accessibility APIs even though visible labels omit octave numbers. Do not introduce an SVG score model or canvas coordinate system.

Alternatives considered: deriving diatonic positions from MIDI alone would require an enharmonic spelling policy; hard-coded positions for seventeen pitches would duplicate the mapping and be harder to verify.

### Pack chord notes into center-out collision slots

Size each sphere to 46% of a staff-line spacing, while adjacent diatonic positions remain half a spacing apart. Distinct staff positions can therefore share one vertical column with a small gap; only notes at exactly the same position require horizontal separation. Increase staff spacing relative to the old layout so the spheres become smaller without making their labels illegible.

Process present notes from low to high. For each note, try horizontal slots in center-out order (`0, -1, +1, -2, +2, ...`) and choose the first whose sphere does not intersect a previously placed sphere. Compare same-column vertical distances against the actual diameter ratio, then translate all slots so the occupied cluster is centered on the staff.

Use one column width per slot and CSS staff metrics based on `clamp()` so spheres, labels, line spacing, and offsets scale together. Include fading notes in this calculation. Ledger marks follow their respective spheres and remain behind the shaded fill. This deterministic interval-packing approach keeps ordinary chords vertical and needs only two columns for the full seventeen-note chromatic cluster.

Alternatives considered: fixed alternating left/right positions cover simple seconds but fail denser chromatic clusters; measuring DOM rectangles after every update would add layout thrashing and make tests dependent on browser timing; unrestricted horizontal spreading would resemble a sequence rather than a chord.

### Share the palette and preserve accessible note identity

Move the twelve existing color declarations to a shared pitch-marker selector so both views use the same `--note-color` values and no hex value is duplicated. Staff spheres retain that color beneath radial-gradient highlights and shading, with subtle inset and drop shadows for depth. The stage's dark text color remains over the lighter central region of each sphere to preserve label clarity.

Retain visible case-based labels and low-to-high DOM order. Give the staff region a non-live accessible name, mark outgoing circles hidden, and provide visible focus states on the selector. Verify dark-text contrast against all twelve fills. Under `prefers-reduced-motion: reduce`, disable note transitions in both views.

Alternatives considered: colored outlines with dark fills would require a second visual interpretation of the palette; color-only noteheads would lose the explicit accidental and octave labels.

## Risks / Trade-offs

- [Seventeen-note chromatic clusters exceed the available width] → Use compact center-out slot packing and proportional staff metrics; verify bounding rectangles and label visibility at 640 and 1280 CSS pixels.
- [Fixed sharp spelling produces unconventional chord notation] → Document `C D# G` explicitly and defer harmonic respelling to a separate change rather than adding partial chord recognition.
- [A system treble-clef glyph is unavailable] → Keep a textual accessible staff identifier and verify the glyph in Chromium; use a small inline vector fallback if platform rendering fails, without adding an asset dependency.
- [Hidden views retain stale notes or timers] → Forward every snapshot to both renderers, hide inactive containers, and test switching during a fade plus complete destruction.
- [Released notes cause active circles to jump] → Include outgoing circles in layout until their shared removal timers complete.
- [Dark labels fail contrast on a pitch color] → Test every palette pair against the dark text color and adjust only the shared dark foreground if necessary.
- [Selector interaction retriggers or releases notes] → Keep selection outside controller event handling and add integration assertions around audio calls and held-key release.

## Migration Plan

Extract the current label behavior with its tests passing, then add the staff renderer and selector behind the unchanged page-view interface. Update usage documentation and run the complete unit, typecheck, production-build, and Chromium geometry checks before publishing through the existing Pages workflow. Rollback is a revert of the visualization change; there is no stored preference, backend state, or deployment-schema migration.
