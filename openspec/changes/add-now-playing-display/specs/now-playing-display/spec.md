# Spec Delta

## Purpose

Gives players immediate, readable visual feedback about the pitch classes they are playing. It presents current notes and chords without octave suffixes, staff notation, or reliance on color alone.

## ADDED Requirements

### Requirement: Every sounding pitch class is identified
The display SHALL show one readable label for every active pitch class, using the note name without an octave suffix.

#### Scenario: A natural note is played
- **WHEN** the player presses `A`
- **THEN** the central display shows `C`

#### Scenario: An accidental note is played
- **WHEN** the player presses `W`
- **THEN** the central display shows `C#`

#### Scenario: A chord is played
- **WHEN** the player holds `A`, `S`, and `D` together
- **THEN** the display shows `C`, `D`, and `E` rather than only the latest note

#### Scenario: Two octaves of one pitch class are played
- **WHEN** the player holds `A` and `K` together
- **THEN** the display shows one `C` label rather than duplicate labels or octave suffixes

### Requirement: Pitch classes use a stable ordered layout
The display SHALL present one label prominently and arrange simultaneous pitch classes as an adaptive group in chromatic order.

#### Scenario: Notes arrive out of pitch order
- **WHEN** the player presses `D`, then `A`, then `S` without releasing earlier keys
- **THEN** the displayed group is ordered `C`, `D`, `E`

#### Scenario: All mapped notes sound together
- **WHEN** all seventeen mapped notes are active
- **THEN** all twelve pitch-class labels remain visible in a group that fits the available display without overlapping labels

### Requirement: Colors identify pitch classes
Each of the twelve pitch classes SHALL have a stable color distinct from the other pitch classes, shared across octaves and supplemented by the textual pitch-class label.

#### Scenario: A pitch class repeats in another octave
- **WHEN** the player plays `C4` and later plays `C5`
- **THEN** both presentations use the same `C` label and the same color

#### Scenario: Adjacent pitch classes are played
- **WHEN** the player plays `C4` and `C#4` together
- **THEN** the notes use different colors and retain their distinct `C` and `C#` labels

### Requirement: Released pitch classes leave the display
A pitch-class label SHALL begin a 500 ms fade when no notes of that class remain active, SHALL remain absent after that transition, and SHALL NOT alter other active labels.

#### Scenario: One chord tone is released
- **WHEN** the player releases `S` while `A` and `D` remain held
- **THEN** `D` fades out while `C` and `E` remain visible and unchanged

#### Scenario: One octave and then the other is released
- **WHEN** the player releases `A` while `K` remains held, then releases `K`
- **THEN** `C` remains active until `K` is released and then fades away after 500 ms

#### Scenario: A pitch class is replayed during its fade
- **WHEN** a released pitch class is played again before its fade completes
- **THEN** its label returns to the active group and is not removed by the earlier release

#### Scenario: Focus is lost while notes sound
- **WHEN** the browser window loses focus while notes are displayed
- **THEN** every label leaves the active display and no pitch-class label remains after the release transitions

### Requirement: Silence has an idle state
The display SHALL use a dark visual stage and show a subdued prompt instead of a stale pitch-class label whenever no notes are active.

#### Scenario: The page opens
- **WHEN** the page loads before any mapped key is pressed
- **THEN** the central stage contains an idle prompt and no pitch-class label

#### Scenario: The final note is released
- **WHEN** the last active pitch-class label completes its release transition
- **THEN** the display returns to the idle prompt without retaining the last note or chord
