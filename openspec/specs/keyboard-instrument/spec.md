# keyboard-instrument Specification

## Purpose

Lets a desktop-browser user play chromatic pitches with a computer keyboard. It owns the keyboard-to-pitch mapping and the audible lifecycle of the single active note.

## Requirements

### Requirement: Chromatic keyboard mapping
The instrument SHALL use twelve-tone equal temperament with A4=440 Hz and this mapping: `A=C4`, `W=C#4`, `S=D4`, `E=D#4`, `D=E4`, `F=F4`, `T=F#4`, `G=G4`, `Y=G#4`, `H=A4`, `U=A#4`, `J=B4`, `K=C5`, `O=C#5`, `L=D5`, `P=D#5`, `;=E5`.

#### Scenario: Natural keys play their mapped pitches
- **WHEN** the player presses `A`, `S`, `D`, `F`, `G`, `H`, `J`, `K`, `L`, or `;`
- **THEN** the instrument respectively plays C4, D4, E4, F4, G4, A4, B4, C5, D5, or E5

#### Scenario: Accidental keys play their mapped pitches
- **WHEN** the player presses `W`, `E`, `T`, `Y`, `U`, `O`, or `P`
- **THEN** the instrument respectively plays C#4, D#4, F#4, G#4, A#4, C#5, or D#5

#### Scenario: A4 uses the reference tuning
- **WHEN** the player presses `H`
- **THEN** the instrument plays A4 at 440 Hz

### Requirement: Mapped keydown starts playback
The instrument SHALL start the mapped pitch on keydown without requiring a separate audio-enable control.

#### Scenario: First note unlocks browser audio
- **WHEN** the player presses a mapped key while browser audio is suspended
- **THEN** the instrument resumes audio and plays the mapped pitch

### Requirement: Held keys play simultaneously
The instrument SHALL play an independent pitch for every held mapped key without releasing or changing the pitches of other held keys.

#### Scenario: A second key adds a chord tone
- **WHEN** the player holds `A` and presses `S` before releasing `A`
- **THEN** the instrument plays C4 and D4 simultaneously

#### Scenario: All mapped keys can play together
- **WHEN** keydown events arrive for all seventeen mapped keys before any corresponding keyup event
- **THEN** the instrument plays all seventeen mapped pitches simultaneously

### Requirement: Releasing the active key ends its note
The instrument SHALL end only the playback associated with a released held key while leaving notes for other held keys unchanged.

#### Scenario: Active key is released
- **WHEN** the player releases the only held mapped key
- **THEN** the instrument releases that note and becomes silent after its release envelope

#### Scenario: One chord tone is released
- **WHEN** the player holds `A`, `S`, and `D`, then releases `S`
- **THEN** the instrument releases D4 while C4 and E4 continue unchanged

#### Scenario: Inactive key is released
- **WHEN** the player releases a key other than those for the currently sounding held notes
- **THEN** every currently sounding held note continues unchanged

### Requirement: Keyboard auto-repeat does not retrigger notes
The instrument SHALL ignore repeated keydown events generated while a key remains held.

#### Scenario: Held key auto-repeats
- **WHEN** a keydown event marked as auto-repeat arrives for the active key
- **THEN** the instrument does not restart or alter the sounding note

### Requirement: Unmapped and modified keys have no effect
The instrument SHALL ignore unmapped keys and key presses carrying Ctrl, Meta, or Alt modifiers.

#### Scenario: Unmapped key is pressed
- **WHEN** the player presses an unmapped key
- **THEN** the instrument does not start, stop, or change a note

#### Scenario: Mapped key is used with a shortcut modifier
- **WHEN** the player presses a mapped key together with Ctrl, Meta, or Alt
- **THEN** the instrument does not start, stop, or change a note

### Requirement: Focus loss ends playback
The instrument SHALL release every active note when the browser window loses focus.

#### Scenario: Window loses focus while a note sounds
- **WHEN** the browser window loses focus while one or more mapped keys are held
- **THEN** the instrument releases every active note and becomes silent after their release envelopes

#### Scenario: Released notes stay off after focus returns
- **WHEN** the browser window regains focus without a new mapped keydown
- **THEN** the instrument remains silent
