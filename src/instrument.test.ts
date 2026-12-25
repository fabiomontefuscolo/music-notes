import { describe, expect, it } from 'vitest';
import { WebAudioNotePlayer } from './audio';
import { InstrumentController } from './instrument';
import { FakeAudioContext } from './test/fake-audio-context';

function setup() {
  const context = new FakeAudioContext();
  const player = new WebAudioNotePlayer(() => context.asAudioContext());
  const controller = new InstrumentController(player);
  return { context, controller };
}

describe('InstrumentController', () => {
  it('replaces the active pitch when a second key is pressed', () => {
    const { context, controller } = setup();

    controller.keyDown('a');
    controller.keyDown('s');

    expect(context.createOscillator).toHaveBeenCalledTimes(1);
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(
      440 * 2 ** ((62 - 69) / 12),
      10,
    );
  });

  it('releases the note when the active key is released', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    context.gain.gain.linearRampToValueAtTime.mockClear();

    controller.keyUp('a');

    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
  });

  it('continues the new note when an inactive key is released', () => {
    const { context, controller } = setup();
    controller.keyDown('a');
    controller.keyDown('s');
    context.gain.gain.linearRampToValueAtTime.mockClear();

    controller.keyUp('a');

    expect(context.gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    expect(context.oscillator.frequency.value).toBeCloseTo(293.664768, 6);
  });
});
