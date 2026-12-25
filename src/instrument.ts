import type { NotePlayer } from './audio';
import { getPitchForKey, type KeyPitch } from './pitch';

export class InstrumentController {
  private readonly activePitches = new Map<KeyPitch['key'], KeyPitch>();

  constructor(private readonly player: NotePlayer) {}

  keyDown(key: string): void {
    const pitch = getPitchForKey(key);
    if (!pitch || this.activePitches.has(pitch.key)) return;

    this.player.noteOn(pitch);
    this.activePitches.set(pitch.key, pitch);
  }

  keyUp(key: string): void {
    const pitch = getPitchForKey(key);
    if (!pitch || !this.activePitches.delete(pitch.key)) return;

    this.player.noteOff(pitch);
  }

  releaseAllNotes(): void {
    for (const pitch of this.activePitches.values()) this.player.noteOff(pitch);
    this.activePitches.clear();
  }
}
