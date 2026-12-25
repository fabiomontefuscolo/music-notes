# now-playing-display Specification

## Purpose

Gives players immediate, readable visual feedback about the pitches they are playing. It presents current notes and chords with case-based octaves, without numeric suffixes, staff notation, or reliance on color alone.

## Requirements

### Requirement: Every sounding pitch is identified
The display SHALL show one readable label for every active pitch, using uppercase names for octave 4 and lowercase names for octave 5 without numeric octave suffixes.

#### Scenario: A natural note is played
- **WHEN** the player presses `A`
- **THEN** the central display shows `C`

#### Scenario: An accidental note is played
- **WHEN** the player presses `W`
- **THEN** the central display shows `C#`

#### Scenario: Higher-octave notes are played
- **WHEN** the player holds `K` and `O` together
- **THEN** the central display shows `c` and `c#`

#### Scenario: A chord is played
- **WHEN** the player holds `A`, `S`, and `D` together
- **THEN** the display shows `C`, `D`, and `E` rather than only the latest note

#### Scenario: Two octaves of one pitch class are played
- **WHEN** the player holds `A` and `K` together
- **THEN** the display shows separate `C` and `c` labels without numeric suffixes

### Requirement: Notes use a stable ordered layout
The display SHALL present one note prominently and arrange simultaneous notes as an adaptive group ordered from lowest to highest pitch.

#### Scenario: Notes arrive out of pitch order
- **WHEN** the player presses `D`, then `A`, then `S` without releasing earlier keys
- **THEN** the displayed group is ordered `C`, `D`, `E`

#### Scenario: All mapped notes sound together
- **WHEN** all seventeen mapped notes are active
- **THEN** every case-based pitch label remains visible in a group that fits the available display without overlapping labels

### Requirement: Colors identify pitch classes
Each of the twelve pitch classes SHALL have a stable color distinct from the other pitch classes, shared across octaves and supplemented by the textual pitch label.

#### Scenario: A pitch class repeats in another octave
- **WHEN** the player plays `C4` and later plays `C5`
- **THEN** both presentations use the same color while their labels are respectively `C` and `c`

#### Scenario: Adjacent pitch classes are played
- **WHEN** the player plays `C4` and `C#4` together
- **THEN** the notes use different colors and retain their distinct `C` and `C#` labels

### Requirement: Released notes leave the display
A released pitch label SHALL begin a 500 ms fade while other active labels remain unchanged, and SHALL be absent after that transition without becoming visual history.

#### Scenario: One chord tone is released
- **WHEN** the player releases `S` while `A` and `D` remain held
- **THEN** `D` fades out while `C` and `E` remain visible and unchanged

#### Scenario: The lower octave is released first
- **WHEN** the player releases `A` while `K` remains held
- **THEN** `C` fades out while `c` remains active and unchanged

#### Scenario: The higher octave is released first
- **WHEN** the player releases `K` while `A` remains held
- **THEN** `c` fades out while `C` remains active and unchanged

#### Scenario: A note is replayed during its fade
- **WHEN** a released note is pressed again before its fade completes
- **THEN** its label returns to the active group and is not removed by the earlier release

#### Scenario: Focus is lost while notes sound
- **WHEN** the browser window loses focus while notes are displayed
- **THEN** every label leaves the active display and no pitch label remains after the release transitions

### Requirement: Silence has an idle state
The display SHALL use a dark visual stage and show a subdued prompt instead of a stale pitch label whenever no notes are active.

#### Scenario: The page opens
- **WHEN** the page loads before any mapped key is pressed
- **THEN** the central stage contains an idle prompt and no pitch label

#### Scenario: The final note is released
- **WHEN** the last active pitch label completes its release transition
- **THEN** the display returns to the idle prompt without retaining the last note or chord
