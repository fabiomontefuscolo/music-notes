# Design

## Context

See `proposal.md` for motivation and `specs/keyboard-instrument/spec.md` for the behavior contract.

`InstrumentController` currently stores one active key, while `WebAudioNotePlayer` lazily creates one oscillator and retunes it for every note. The browser layer already filters auto-repeat and shortcut modifiers, normalizes key case through the pitch mapping, and handles window blur. The instrument has seventeen possible pitches and uses sine oscillators.

## Goals / Non-Goals

**Goals:**

- Track and control each held note independently by normalized mapped key.
- Keep one lazily created `AudioContext` and preserve gesture-based audio unlocking.
- Bound voice count and combined output amplitude, including during attack and release ramps.
- Make repeated presses and releases affect only the intended voice.

**Non-Goals:**

- New timbres, effects, volume controls, mobile input, or music notation.
- Dynamic mixing or voice stealing.
- A software workaround for physical keyboards that cannot report particular key combinations.

## Decisions

### Identify notes by normalized mapped key

Use `KeyPitch.key` as the note identity in both the controller and player. Replace the controller's single active key with a map of active keys to pitches. Ignore a keydown when that key is already active; delete a key from the map only when its matching keyup arrives.

This preserves the existing case-insensitive `event.key` mapping. Using `KeyboardEvent.code` or introducing note IDs was rejected because it would change keyboard-layout behavior without helping the one-key-to-one-pitch model.

### Use one bounded, persistent voice per mapped key

Create one oscillator and gain node lazily for each requested pitch, store voices by `KeyPitch.key`, and connect them to one shared `AudioContext`. Set each oscillator to its fixed mapped frequency and reuse its voice across successive presses. The maximum is seventeen oscillators.

Persistent per-key voices avoid the release-tail cleanup and rapid-retrigger races associated with creating and stopping transient oscillators. A single shared oscillator cannot satisfy polyphony, while a transient-voice design would require additional asynchronous cleanup for no meaningful scalability benefit at this bounded size.

### Make note release pitch-specific

Change the internal player contract so `noteOff` receives the pitch to release. The controller's focus-loss operation iterates over its active pitches, releases each one, and clears the active-note map. Releasing an unknown or inactive pitch remains a no-op and does not create an audio context.

A parameterless `noteOff` cannot select an individual chord tone. A separate player-wide `allNotesOff` operation is unnecessary because the controller already owns the set of active pitches.

### Reserve static headroom for the full key mapping

Set each voice's attack target to `1 / KEY_PITCHES.length`, with all attack and release gains bounded between zero and that target. Since there is at most one voice per mapped key, even seventeen in-phase, full-scale sine waves cannot sum beyond full-scale output, including during envelope transitions.

Static headroom is deterministic and avoids the loudness shifts and transition accounting of active-note-count normalization. A compressor or limiter was rejected for this version because it adds mixing complexity and less predictable timbre. The trade-off is a quieter single note, which is preferable to unexpected clipping and can be revisited independently if needed.

### Preserve audio unlocking without dropping notes

Create and schedule every requested voice even when its context is suspended, and request `resume()` from the note-triggering gesture as today. A later keydown retries a rejected or still-pending resume while its own note remains scheduled.

### Make retrigger envelopes continuous

When a reused voice is pressed or released, cancel its future gain automation and begin the new ramp from its current gain value. This avoids discontinuities when a key is pressed again during its release envelope. Other voices receive no frequency or gain automation.

## Risks / Trade-offs

- [Some hardware cannot report every chord combination] → Document this browser/hardware limitation; test all seventeen voices through delivered events without promising physical-key rollover.
- [Persistent silent oscillators consume resources] → Keep their number bounded at seventeen and their inactive gains at zero.
- [Static headroom makes isolated notes quieter] → Use a safe, predictable default now; consider user-controlled mixing separately.
- [Rapid key transitions can interrupt scheduled ramps] → Cancel and restart automation only on the affected voice, beginning at its current gain.
- [A rejected audio resume could otherwise lose later notes] → Schedule each voice independently and retry resume on each subsequent mapped keydown.

## Migration Plan

Update the controller, internal player contract, browser blur wiring, and tests as one coherent unit; no persisted data or public external API requires migration. Verify the complete test suite, type checking, production build, and strict OpenSpec validation before archiving. At archive time, update the capability Purpose to describe active notes rather than a single active note. Rollback is a revert of the same unit.
