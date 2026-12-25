import { describe, expect, it } from 'vitest';
import { getFrequency, getPitchForKey, KEY_PITCHES } from './pitch';

const expectedPitches = [
  { key: 'a', name: 'C4', midi: 60, frequency: 261.625565 },
  { key: 'w', name: 'C#4', midi: 61, frequency: 277.182631 },
  { key: 's', name: 'D4', midi: 62, frequency: 293.664768 },
  { key: 'e', name: 'D#4', midi: 63, frequency: 311.126984 },
  { key: 'd', name: 'E4', midi: 64, frequency: 329.627557 },
  { key: 'f', name: 'F4', midi: 65, frequency: 349.228231 },
  { key: 't', name: 'F#4', midi: 66, frequency: 369.994423 },
  { key: 'g', name: 'G4', midi: 67, frequency: 391.995436 },
  { key: 'y', name: 'G#4', midi: 68, frequency: 415.304698 },
  { key: 'h', name: 'A4', midi: 69, frequency: 440 },
  { key: 'u', name: 'A#4', midi: 70, frequency: 466.163762 },
  { key: 'j', name: 'B4', midi: 71, frequency: 493.883301 },
  { key: 'k', name: 'C5', midi: 72, frequency: 523.251131 },
  { key: 'o', name: 'C#5', midi: 73, frequency: 554.365262 },
  { key: 'l', name: 'D5', midi: 74, frequency: 587.329536 },
  { key: 'p', name: 'D#5', midi: 75, frequency: 622.253967 },
  { key: ';', name: 'E5', midi: 76, frequency: 659.255114 },
] as const;

describe('pitch model', () => {
  it('contains all 17 mappings in piano order', () => {
    expect(KEY_PITCHES).toEqual(
      expectedPitches.map(({ key, name, midi }) => ({ key, name, midi })),
    );
  });

  it.each(expectedPitches)('maps $key to $name at the expected frequency', (expected) => {
    const pitch = getPitchForKey(expected.key);

    expect(pitch).toEqual({
      key: expected.key,
      name: expected.name,
      midi: expected.midi,
    });
    expect(getFrequency(pitch!)).toBeCloseTo(expected.frequency, 6);
  });

  it('uses A4=440 Hz as the tuning reference', () => {
    expect(getFrequency(getPitchForKey('h')!)).toBe(440);
  });

  it('returns no pitch for an unmapped key', () => {
    expect(getPitchForKey('z')).toBeUndefined();
  });
});
