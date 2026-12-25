# staff-visualization Specification

## Purpose

Gives players an optional treble-staff representation of active keyboard pitches while preserving the existing label display. It connects pitch playback with staff position without adding rhythm, notation history, or harmonic spelling inference.

## Requirements

### Requirement: Player chooses a visualization
The stage SHALL provide keyboard-accessible `Labels` and `Staff` choices, open in `Labels` on every page load, and retain a staff selection only until reload.

#### Scenario: The page opens
- **WHEN** the player opens the instrument
- **THEN** the existing label visualization is active and `Labels` is identified as the selected choice

#### Scenario: Staff is selected with a keyboard
- **WHEN** the player activates the `Staff` choice using keyboard navigation
- **THEN** the staff visualization replaces the label stage and `Staff` is identified as the selected choice

#### Scenario: The page reloads
- **WHEN** the player reloads the page after selecting `Staff`
- **THEN** the instrument opens in `Labels` rather than restoring the earlier selection

### Requirement: Switching preserves the current performance
Changing visualization SHALL preserve every active pitch and SHALL NOT start, retrigger, release, or otherwise alter audio playback.

#### Scenario: A sounding chord moves to the staff
- **WHEN** the player holds `A`, `E`, and `G` and selects `Staff`
- **THEN** the staff shows `C`, `D#`, and `G` while the same three pitches continue sounding without interruption

#### Scenario: The player returns to labels
- **WHEN** the player selects `Labels` while notes remain held
- **THEN** the label view shows the same active pitches and their playback continues unchanged

### Requirement: Staff places pitches in treble notation
The Staff view SHALL center a five-line treble staff on the dark stage and position each pitch by its fixed letter name, with E4 on the bottom line and F5 on the top line.

#### Scenario: Notes occupy lines and spaces
- **WHEN** the player holds `D`, `F`, and `K`
- **THEN** E4 appears on the bottom line, F4 in the first space, and C5 in the third space

#### Scenario: The highest note appears
- **WHEN** the player presses `;`
- **THEN** E5 appears in the top space below the F5 line

#### Scenario: Notes below the staff appear
- **WHEN** the player holds `A` and `S`
- **THEN** C4 appears on one ledger line below the staff and D4 appears in the space immediately below the bottom line

#### Scenario: An accidental uses its letter-name position
- **WHEN** the player presses `E`
- **THEN** D#4 appears at D4's position immediately below the staff rather than at E4's position

### Requirement: Notes use labeled pitch-colored circles
Each active pitch SHALL appear as a compact sphere with its existing pitch-class color, highlights and shading, and a dark case-based label without a numeric octave suffix.

#### Scenario: A pitch class repeats in another octave
- **WHEN** the player holds `A` and `K` in Staff view
- **THEN** separate circles labeled `C` and `c` use the same fill color at their respective staff positions

#### Scenario: Adjacent pitch classes appear
- **WHEN** the player holds `A` and `W` in Staff view
- **THEN** the `C` and `C#` circles use different existing fill colors and remain separately identifiable

### Requirement: Staff uses fixed sharp spelling
The Staff view SHALL reuse the keyboard's sharp-based pitch names and SHALL NOT infer flats or other enharmonic spellings from a chord.

#### Scenario: A C-minor triad is played
- **WHEN** the player holds `A`, `E`, and `G` in Staff view
- **THEN** the circles are labeled `C`, `D#`, and `G`, with `D#` at the D staff position, rather than respelled as `C`, `Eb`, and `G`

### Requirement: Chords form a centered cluster
Simultaneous note circles SHALL form one centered chord cluster, using horizontal offsets only where needed to prevent overlap rather than spreading notes into a melodic sequence.

#### Scenario: Adjacent notes fit in one column
- **WHEN** the player holds `A`, `S`, and `D` in Staff view
- **THEN** C4, D4, and E4 share one vertical column without overlapping or obscuring their labels

#### Scenario: Notes share a staff position
- **WHEN** the player holds `A` and `W` in Staff view
- **THEN** C4 and C#4 use horizontal offsets to prevent their circles from overlapping

#### Scenario: All mapped notes sound together
- **WHEN** all seventeen mapped notes are active in a 640-CSS-pixel-wide desktop viewport
- **THEN** every circle remains fully visible without overlapping another circle or obscuring its label

### Requirement: Released staff notes fade independently
A released staff note SHALL fade for 500 ms and then disappear without affecting other notes; replaying it during the fade SHALL restore the active circle and cancel its removal.

#### Scenario: One chord tone is released
- **WHEN** the player releases `E` while `A` and `G` remain held in Staff view
- **THEN** only the `D#` circle fades while `C` and `G` remain active and unchanged

#### Scenario: A note is replayed during its fade
- **WHEN** a released note is pressed again before its 500 ms fade completes
- **THEN** its circle returns to the active chord and is not removed by the earlier release

#### Scenario: Focus is lost while notes sound
- **WHEN** the browser window loses focus while staff notes are active
- **THEN** every circle leaves the active chord and no circle remains after the release transitions

### Requirement: Empty staff remains visible
The Staff view SHALL keep the staff visible and show a subdued idle prompt only when neither active nor fading notes remain.

#### Scenario: Staff is selected before playing
- **WHEN** the player selects `Staff` while the instrument is idle
- **THEN** the empty staff and idle prompt are visible with no note circles

#### Scenario: The final note is released
- **WHEN** the last staff note completes its release transition
- **THEN** its circle is absent and the idle prompt appears beneath the still-visible staff

#### Scenario: The idle prompt changes visibility
- **WHEN** the first note appears or the final note completes its release transition
- **THEN** the staff keeps the same position and size while the idle prompt appears or disappears
