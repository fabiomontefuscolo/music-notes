# Spec Delta

## Purpose

Gives players immediate, readable visual feedback about the pitches they are playing. It presents current notes and chords without requiring knowledge of staff notation or color alone.

## ADDED Requirements

### Requirement: Every sounding pitch is identified
The display SHALL show the pitch name and octave of every currently active note as readable text.

#### Scenario: A natural note is played
- **WHEN** the player presses `A`
- **THEN** the central display shows `C4`

#### Scenario: An accidental note is played
- **WHEN** the player presses `W`
- **THEN** the central display shows `C#4` including its octave

#### Scenario: A chord is played
- **WHEN** the player holds `A`, `S`, and `D` together
- **THEN** the display shows `C4`, `D4`, and `E4` rather than only the latest note

### Requirement: Chords use a stable ordered layout
The display SHALL present one note prominently and arrange simultaneous notes as an adaptive group ordered from lowest to highest pitch.

#### Scenario: Notes arrive out of pitch order
- **WHEN** the player presses `D`, then `A`, then `S` without releasing earlier keys
- **THEN** the displayed group is ordered `C4`, `D4`, `E4`

#### Scenario: All mapped notes sound together
- **WHEN** all seventeen mapped notes are active
- **THEN** every pitch remains visible in a group that fits the available display without overlapping labels

### Requirement: Colors identify pitch classes
Each of the twelve pitch classes SHALL have a stable color distinct from the other pitch classes, shared across octaves and supplemented by the textual pitch label.

#### Scenario: A pitch class repeats in another octave
- **WHEN** the player plays `C4` and later plays `C5`
- **THEN** both notes use the same color while their octave labels remain `4` and `5`

#### Scenario: Adjacent pitch classes are played
- **WHEN** the player plays `C4` and `C#4` together
- **THEN** the notes use different colors and retain their distinct textual labels

### Requirement: Released notes leave the display
A released note SHALL begin a brief fade-out while other active notes remain unchanged, and SHALL be absent after that transition without becoming visual history.

#### Scenario: One chord tone is released
- **WHEN** the player releases `S` while `A` and `D` remain held
- **THEN** `D4` fades out while `C4` and `E4` remain visible and unchanged

#### Scenario: A note is replayed during its fade
- **WHEN** a released note is pressed again before its fade-out completes
- **THEN** its label returns to the active group and is not removed by the earlier release

#### Scenario: Focus is lost while notes sound
- **WHEN** the browser window loses focus while notes are displayed
- **THEN** every note leaves the active display and no pitch remains after the release transitions

### Requirement: Silence has an idle state
The display SHALL use a dark visual stage and show a subdued prompt instead of a stale pitch whenever no notes are active.

#### Scenario: The page opens
- **WHEN** the page loads before any mapped key is pressed
- **THEN** the central stage contains an idle prompt and no pitch label

#### Scenario: The final note is released
- **WHEN** the last active note completes its release transition
- **THEN** the display returns to the idle prompt without retaining the last note or chord
