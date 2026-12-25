export const KEY_PITCHES = [
  { key: 'a', name: 'C4', midi: 60 },
  { key: 'w', name: 'C#4', midi: 61 },
  { key: 's', name: 'D4', midi: 62 },
  { key: 'e', name: 'D#4', midi: 63 },
  { key: 'd', name: 'E4', midi: 64 },
  { key: 'f', name: 'F4', midi: 65 },
  { key: 't', name: 'F#4', midi: 66 },
  { key: 'g', name: 'G4', midi: 67 },
  { key: 'y', name: 'G#4', midi: 68 },
  { key: 'h', name: 'A4', midi: 69 },
  { key: 'u', name: 'A#4', midi: 70 },
  { key: 'j', name: 'B4', midi: 71 },
  { key: 'k', name: 'C5', midi: 72 },
  { key: 'o', name: 'C#5', midi: 73 },
  { key: 'l', name: 'D5', midi: 74 },
  { key: 'p', name: 'D#5', midi: 75 },
  { key: ';', name: 'E5', midi: 76 },
] as const;

export type KeyPitch = (typeof KEY_PITCHES)[number];

const pitchesByKey = new Map<string, KeyPitch>(
  KEY_PITCHES.map((pitch) => [pitch.key, pitch]),
);

export function getPitchForKey(key: string): KeyPitch | undefined {
  return pitchesByKey.get(key.toLowerCase());
}

export function getFrequency(pitch: Pick<KeyPitch, 'midi'>): number {
  return 440 * 2 ** ((pitch.midi - 69) / 12);
}
