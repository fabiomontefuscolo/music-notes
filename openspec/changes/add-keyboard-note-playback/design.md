# Design

## Context

The repository is greenfield: it contains OpenSpec planning artifacts but no application, package manager, or test setup. The playback behavior is defined in `specs/keyboard-instrument/spec.md`; this design establishes the smallest browser architecture that can implement and test it without anticipating the notation renderer.

## Goals / Non-Goals

**Goals:**

- Keep keyboard-to-sound latency low and note transitions deterministic.
- Separate pitch mapping and note lifecycle from the browser audio boundary.
- Make the DOM keyboard behavior testable with real internal collaborators.
- Leave a small, understandable codebase for the notation follow-up to extend.

**Non-Goals:**

- Build a general-purpose synthesizer, visual keyboard, or reusable audio library.
- Support sampled instruments, effects, configurable tuning, or alternate keyboard layouts.
- Introduce state management, routing, a backend, or persistence.

## Decisions

### Use vanilla TypeScript with Vite

Use a static HTML entry point, TypeScript modules, and Vite for development and production builds. A UI framework would add lifecycle and state abstractions without benefiting a page whose only interactive output is audio.

**Alternative considered:** React or another UI framework. Rejected for v0 because there is no component complexity to justify it; the notation change can reassess rendering needs independently.

### Represent pitches with one ordered mapping and MIDI numbers

Keep a single exhaustive mapping from normalized `KeyboardEvent.key` values to pitch names and MIDI note numbers. Derive frequency using `440 * 2 ** ((midi - 69) / 12)` rather than duplicating frequencies in the table. Use the same mapping data to render concise usage instructions.

Normalize letter keys to lowercase so Shift and Caps Lock do not change the mapping. Ignore events with Ctrl, Meta, or Alt, auto-repeat events, and unmapped keys before they reach note lifecycle logic.

**Alternative considered:** `KeyboardEvent.code` and fixed physical QWERTY positions. Rejected for v0 because the requested contract names typed characters; alternate-layout physical-position behavior can be designed later if needed.

### Use one persistent Web Audio voice

Create an `AudioContext` lazily on the first accepted keydown and call `resume()` within that user gesture. Use one started `OscillatorNode` connected through a `GainNode`; keep the oscillator alive and silence it with gain when no note is active. A new note changes the oscillator frequency and retriggers a short gain attack, while release ramps gain to zero. This guarantees a single pitch-producing voice and avoids overlapping release tails.

Use a sine waveform and short gain ramps to limit clicks without prescribing timbre as public behavior. Cache the audio context and nodes rather than creating them per key press. A rejected audio resume promise must be handled without producing an unhandled rejection; a later accepted keydown retries playback.

**Alternative considered:** Create an oscillator for every note. Rejected because rapid note switching can overlap release tails and requires more node cleanup than a monophonic instrument needs.

### Track active-key ownership in an instrument controller

A small controller owns the active normalized key and pitch. On an accepted keydown it replaces any active note and records the new key. Only a keyup matching the active key releases the note; other keyups do nothing. Window `blur` releases the note and clears active-key ownership. DOM event registration and cleanup live at the application entry point, not inside the Web Audio adapter.

The audio adapter exposes only note-on and note-off operations, while the controller exposes the keyboard-facing behavior. This keeps pitch and transition tests independent of actual sound hardware.

**Alternative considered:** Put all event and audio logic in `main.ts`. Rejected because browser autoplay handling would become entangled with note-transition rules and harder to test.

### Test through public behavior with a browser-audio test double

Use Vitest with a DOM environment. Exhaustively test the 17-key mapping and tuning, then dispatch keyboard and focus events to verify note replacement, active/inactive keyup, repeat and modifier filtering, audio resume attempts, and blur cleanup. Use real pitch, controller, and application wiring code; replace only `AudioContext` and its nodes because sound output is an external browser boundary.

Run type checking, unit/integration tests, and the production build. Manually verify audible playback and note transitions in a desktop browser; automated tests will assert audio operations, not perceived sound quality.

**Alternative considered:** End-to-end browser audio analysis. Rejected for v0 because capturing and evaluating audio would add substantial infrastructure for little confidence beyond the boundary tests and manual check.

## Risks / Trade-offs

- [Browser autoplay policy rejects or suspends audio unexpectedly] → Create/resume audio only from accepted keydown gestures and test suspended-context recovery.
- [A persistent oscillator consumes a small amount of audio processing while idle] → Keep its gain at zero; this is acceptable for one voice and simpler than repeated node lifecycle management.
- [Character-based input varies across keyboard layouts] → Define v0 around typed key values and defer layout-specific physical mappings.
- [Fast key transitions can click even with gain ramps] → Use short attack/release ramps and manually check audible transitions; tuning the timbre remains outside the behavioral contract.

## Migration Plan

This is an initial application scaffold with no deployed state or compatibility surface. Add the app and tooling together, verify tests and the production build, then manually check playback. Rollback consists of removing the new application files; no data migration or service rollback is required.
