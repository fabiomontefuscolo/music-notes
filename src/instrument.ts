import type { NotePlayer } from './audio';
import { getPitchForKey } from './pitch';

export class InstrumentController {
  private activeKey?: string;

  constructor(private readonly player: NotePlayer) {}

  keyDown(key: string): void {
    const pitch = getPitchForKey(key);
    if (!pitch) return;

    this.player.noteOn(pitch);
    this.activeKey = pitch.key;
  }

  keyUp(key: string): void {
    if (!this.activeKey || getPitchForKey(key)?.key !== this.activeKey) return;
    this.releaseActiveNote();
  }

  releaseActiveNote(): void {
    if (!this.activeKey) return;

    this.activeKey = undefined;
    this.player.noteOff();
  }
}
