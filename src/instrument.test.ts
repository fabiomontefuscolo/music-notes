import { describe, expect, it } from 'vitest';
import { WebAudioNotePlayer } from './audio';
import { InstrumentController } from './instrument';
import { getFrequency, getPitchForKey, type KeyPitch } from './pitch';
import { FakeAudioContext } from './test/fake-audio-context';

function setup() {
  const context = new FakeAudioContext();
  const player = new WebAudioNotePlayer(() => context.asAudioContext());
  const controller = new InstrumentController(player);
  return { context, controller };
}

function clearEnvelopes(context: FakeAudioContext) {
  for (const gain of context.gains) {
    gain.gain.cancelScheduledValues.mockClear();
    gain.gain.setValueAtTime.mockClear();
    gain.gain.linearRampToValueAtTime.mockClear();
  }
}

function snapshotNames(snapshots: Array<readonly KeyPitch[]>) {
  return snapshots.map((snapshot) => snapshot.map(({ name }) => name));
}

describe('InstrumentController', () => {
  it('adds an independent pitch when a second key is pressed', () => {
    const { context, controller } = setup();

    controller.keyDown('a');
    controller.keyDown('s');

    expect(context.oscillators).toHaveLength(2);
    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(
      getFrequency(getPitchForKey('a')!),
      10,
    );
    expect(context.oscillators[1].frequency.setValueAtTime).toHaveBeenCalledWith(
      getFrequency(getPitchForKey('s')!),
      10,
    );
    expect(context.gains[0].gain.linearRampToValueAtTime).not.toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
  });

  it('releases only the released chord tone', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    controller.keyDown('s');
    controller.keyDown('d');
    clearEnvelopes(context);

    controller.keyUp('s');

    expect(context.gains[1].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
    for (const index of [0, 2]) {
      expect(context.gains[index].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  it('releases the note when the only active key is released', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    clearEnvelopes(context);

    controller.keyUp('a');

    expect(context.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
  });

  it('continues every active note when an inactive key is released', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    controller.keyDown('s');
    clearEnvelopes(context);

    controller.keyUp('d');

    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  it('does not retrigger an already active key', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    clearEnvelopes(context);

    controller.keyDown('A');

    expect(context.oscillators).toHaveLength(1);
    expect(context.gains[0].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
  });

  it('releases all active notes and forgets their keys', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    controller.keyDown('s');
    controller.keyDown('d');
    clearEnvelopes(context);

    controller.releaseAllNotes();

    expect(context.gains).toHaveLength(3);
    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
    }

    clearEnvelopes(context);
    controller.keyUp('a');
    controller.keyUp('s');
    controller.keyUp('d');
    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  describe('active-pitch observation', () => {
    it('starts empty and emits fresh MIDI-sorted snapshots', () => {
      const { controller } = setup();
      const snapshots: Array<readonly KeyPitch[]> = [];
      controller.subscribe((pitches) => snapshots.push(pitches));

      expect(snapshotNames(snapshots)).toEqual([[]]);

      controller.keyDown('d');
      controller.keyDown('a');
      controller.keyDown('s');

      expect(snapshotNames(snapshots)).toEqual([
        [],
        ['E4'],
        ['C4', 'E4'],
        ['C4', 'D4', 'E4'],
      ]);
      expect(new Set(snapshots).size).toBe(snapshots.length);
    });

    it('removes only the released pitch from the next snapshot', () => {
      const { controller } = setup();
      controller.keyDown('d');
      controller.keyDown('a');
      controller.keyDown('s');
      const snapshots: Array<readonly KeyPitch[]> = [];
      controller.subscribe((pitches) => snapshots.push(pitches));

      expect(snapshotNames(snapshots)).toEqual([['C4', 'D4', 'E4']]);
      snapshots.length = 0;
      controller.keyUp('s');

      expect(snapshotNames(snapshots)).toEqual([['C4', 'E4']]);
    });

    it('does not emit for ignored or empty transitions', () => {
      const { controller } = setup();
      const snapshots: Array<readonly KeyPitch[]> = [];
      controller.subscribe((pitches) => snapshots.push(pitches));
      snapshots.length = 0;

      controller.releaseAllNotes();
      controller.keyDown('z');
      controller.keyUp('z');
      expect(snapshots).toEqual([]);

      controller.keyDown('a');
      expect(snapshotNames(snapshots)).toEqual([['C4']]);
      snapshots.length = 0;
      controller.keyDown('A');
      controller.keyUp('d');

      expect(snapshots).toEqual([]);
    });

    it('emits one empty snapshot when release-all clears active pitches', () => {
      const { controller } = setup();
      controller.keyDown('a');
      controller.keyDown('s');
      const snapshots: Array<readonly KeyPitch[]> = [];
      controller.subscribe((pitches) => snapshots.push(pitches));
      snapshots.length = 0;

      controller.releaseAllNotes();
      controller.releaseAllNotes();
      controller.keyUp('a');
      controller.keyUp('s');

      expect(snapshotNames(snapshots)).toEqual([[]]);
    });

    it('stops emitting after unsubscription', () => {
      const { controller } = setup();
      const snapshots: Array<readonly KeyPitch[]> = [];
      const unsubscribe = controller.subscribe((pitches) => snapshots.push(pitches));
      snapshots.length = 0;

      unsubscribe();
      controller.keyDown('a');
      controller.keyUp('a');
      controller.releaseAllNotes();

      expect(snapshots).toEqual([]);
    });
  });
});
