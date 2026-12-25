# Spec Delta

## ADDED Requirements

### Requirement: Held keys play simultaneously
The instrument SHALL play an independent pitch for every held mapped key without releasing or changing the pitches of other held keys.

#### Scenario: A second key adds a chord tone
- **WHEN** the player holds `A` and presses `S` before releasing `A`
- **THEN** the instrument plays C4 and D4 simultaneously

#### Scenario: All mapped keys can play together
- **WHEN** keydown events arrive for all seventeen mapped keys before any corresponding keyup event
- **THEN** the instrument plays all seventeen mapped pitches simultaneously

## MODIFIED Requirements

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

### Requirement: Focus loss ends playback
The instrument SHALL release every active note when the browser window loses focus.

#### Scenario: Window loses focus while a note sounds
- **WHEN** the browser window loses focus while one or more mapped keys are held
- **THEN** the instrument releases every active note and becomes silent after their release envelopes

#### Scenario: Released notes stay off after focus returns
- **WHEN** the browser window regains focus without a new mapped keydown
- **THEN** the instrument remains silent

## REMOVED Requirements

### Requirement: Playback is monophonic
Starting a note SHALL release any previously sounding note so that at most one pitch sounds at a time.

#### Scenario: A second key replaces the active note
- **WHEN** the player presses a second mapped key before releasing the first
- **THEN** the instrument releases the first pitch and plays only the second pitch

**Reason**: Single-voice playback prevents players from sounding chords with held keyboard keys.

**Migration**: Use the new simultaneous-playback requirement; each mapped key now owns an independent note until that key is released or the window loses focus.
