import type { NotePlayer } from './audio';
import { getPitchForKey, type KeyPitch } from './pitch';

export type ActivePitchesListener = (pitches: readonly KeyPitch[]) => void;

export class InstrumentController {
  private readonly activePitches = new Map<KeyPitch['key'], KeyPitch>();
  private readonly listeners = new Set<ActivePitchesListener>();

  constructor(private readonly player: NotePlayer) {}

  subscribe(listener: ActivePitchesListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  keyDown(key: string): void {
    const pitch = getPitchForKey(key);
    if (!pitch || this.activePitches.has(pitch.key)) return;

    this.player.noteOn(pitch);
    this.activePitches.set(pitch.key, pitch);
    this.emit();
  }

  keyUp(key: string): void {
    const pitch = getPitchForKey(key);
    if (!pitch || !this.activePitches.delete(pitch.key)) return;

    this.player.noteOff(pitch);
    this.emit();
  }

  releaseAllNotes(): void {
    if (this.activePitches.size === 0) return;

    for (const pitch of this.activePitches.values()) this.player.noteOff(pitch);
    this.activePitches.clear();
    this.emit();
  }

  private snapshot(): readonly KeyPitch[] {
    return Object.freeze(
      [...this.activePitches.values()].sort((first, second) => first.midi - second.midi),
    );
  }

  private emit(): void {
    const pitches = this.snapshot();
    for (const listener of this.listeners) listener(pitches);
  }
}
