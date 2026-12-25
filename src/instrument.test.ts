import { describe, expect, it } from 'vitest';
import { WebAudioNotePlayer } from './audio';
import { InstrumentController } from './instrument';
import { getFrequency, getPitchForKey } from './pitch';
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
});
