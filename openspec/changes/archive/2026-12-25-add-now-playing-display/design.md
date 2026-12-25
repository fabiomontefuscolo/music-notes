# Design

## Context

See `proposal.md` for motivation and `specs/now-playing-display/spec.md` for the behavior contract.

`InstrumentController` privately tracks active pitches in key-down order. `bindKeyboardInstrument` creates that controller and owns browser-event cleanup, while `renderInstrumentPage` currently returns static DOM with no update interface. There is no stylesheet. `KeyPitch` already supplies the canonical key, display name, and MIDI number needed for text, pitch ordering, identity, and color selection.

## Goals / Non-Goals

**Goals:**

- Give the view an exact, read-only projection of logical note activity.
- Update only affected note elements and clean up subscriptions and release timers.
- Keep seventeen-note layout, color, text, and motion behavior in browser-native DOM and CSS.

**Non-Goals:**

- Do not infer pitches from an audio analyser or alter synthesis and voice management.
- Do not add a UI framework, canvas renderer, notation library, or external font and color assets.
- Do not establish a note-history model that would prematurely constrain future notation.

## Decisions

### Publish active-note snapshots from the controller

Add a subscription API that immediately supplies the current snapshot and then emits a fresh, MIDI-sorted read-only array after each accepted state change. Duplicate keydown, inactive keyup, unmapped input, and empty release-all operations do not emit. Unsubscribing removes the listener.

Extend `bindKeyboardInstrument` with an optional view observer while preserving its existing context-factory parameter. The binding owns the subscription and disposes it with the browser listeners. `main.ts` composes the page view, binding, and audio controller; the `NotePlayer` interface remains unchanged.

Alternatives considered: DOM custom events would discard type safety and obscure ownership. Letting the view poll controller state would add timing lag and unnecessary work. Passing mutable controller state directly could let presentation code corrupt playback state.

### Reconcile note elements by pitch identity

Change page rendering to return a view with `update(notes)` and `destroy()` operations. Keep a map of note elements keyed by MIDI number so different octaves retain independent labels and release lifecycles. On update, reuse unchanged elements, add new pitches, and move only missing pitches into a releasing state. This preserves stable chord layout and avoids replaying entry effects on every key event.

Use one 500 ms release duration for the fade and pending DOM removal, matching the default Light visualizer's opacity release on dotpiano.com. Mark outgoing elements inactive and hidden from accessibility APIs during the fade. A replay of the same pitch cancels its pending removal and restores that element. Show the idle prompt only when neither active nor outgoing notes remain. `destroy()` cancels every pending timer.

Alternatives considered: rebuilding the whole group on each update would interrupt unchanged notes and complicate fades. Keeping released notes in the active snapshot would misrepresent controller state and turn the view into history.

### Use semantic DOM and responsive CSS

Add `src/style.css` and import it from the composition root. Use a dark full-height stage, centered flex layout, wrapping chord groups, and `clamp()`-based typography. A label-count density attribute distinguishes the dramatic single-note size from denser chords; normal document flow prevents overlap at seventeen pitch labels. Retain the heading, usage instructions, and complete octave-specific mapping as subdued secondary content, with the mapping available inside a collapsible details region.

Use ordinary text rather than canvas or SVG so pitch labels remain selectable, semantic, and straightforward to test. System fonts avoid network dependencies and loading delays.

### Derive color from pitch class, not keyboard position

Set `data-pitch-class` from `midi % 12` and map those twelve values to high-luminance colors in CSS. Remove the trailing octave numeral from central labels, using uppercase through B4 and lowercase from C5 through E5 while retaining the familiar sharp suffix: `C#` and `c#`. This borrows ABC notation's octave case without adopting its `^C` accidental prefix or changing the exact names in the keyboard mapping.

Alternatives considered: inline JavaScript colors would split presentation across languages. Keyboard-key colors would not generalize to other inputs or future notation. Exact-pitch colors would require seventeen easily confused hues.

### Keep motion and meaning accessible

The note name remains visible regardless of color perception. Use a labeled now-playing region rather than an assertive live region so rapid chord changes do not queue interruptions. Target at least 3:1 contrast for large pitch labels and 4.5:1 for secondary text. Under `prefers-reduced-motion: reduce`, remove nonessential transitions; logical state updates and cleanup remain identical.

## Risks / Trade-offs

- [A stale release timer removes a replayed note] → Key timers by MIDI number, cancel them on replay, and test replay before timeout.
- [Case alone makes octave identity unclear] → Keep large typography and verify `C`/`c` and `C#`/`c#` pairs in both release orders.
- [Large chords become unreadable or overflow] → Wrap semantic elements, reduce density through CSS, and verify synthetic seventeen-note input at wide and narrow desktop sizes.
- [Twelve hues are not equally distinguishable for every user] → Treat color only as reinforcement; preserve text labels and check contrast on the dark background.
- [Visual fades briefly trail logical note releases] → Use the confirmed 500 ms transition and remove outgoing notes from the semantic active set immediately.
- [Observer cleanup leaks work after unbinding] → Unsubscribe and destroy the optional view in the binding cleanup, then test that no later event updates it.

## Migration Plan

Add the observer as an optional browser-binding argument and extend page rendering with a return value; existing audio construction and playback behavior need no migration. Update tests and usage documentation with the visual contract. Rollback is a revert of the display, wiring, and stylesheet changes; no persisted data or deployed schema is involved.
