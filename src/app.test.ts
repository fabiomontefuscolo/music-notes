import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindKeyboardInstrument } from './app';
import { FakeAudioContext } from './test/fake-audio-context';

let cleanup: (() => void) | undefined;

afterEach(() => {
  cleanup?.();
  cleanup = undefined;
});

function setup(state: AudioContextState = 'running') {
  const context = new FakeAudioContext();
  context.state = state;
  const contextFactory = vi.fn(() => context.asAudioContext());
  cleanup = bindKeyboardInstrument(window, contextFactory);
  return { context, contextFactory };
}

function key(type: 'keydown' | 'keyup', value: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent(type, { key: value, ...init }));
}

describe('keyboard browser wiring', () => {
  it('plays and releases a mapped key through DOM events', () => {
    const { context } = setup();

    key('keydown', 'a');
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(
      440 * 2 ** ((60 - 69) / 12),
      10,
    );

    context.gain.gain.linearRampToValueAtTime.mockClear();
    key('keyup', 'a');
    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
  });

  it('normalizes letter case for keydown and keyup', () => {
    const { context } = setup();

    key('keydown', 'H', { shiftKey: true });
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);

    context.gain.gain.linearRampToValueAtTime.mockClear();
    key('keyup', 'h');
    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
  });

  it('ignores keyboard auto-repeat', () => {
    const { context } = setup();
    key('keydown', 'a');
    context.oscillator.frequency.setValueAtTime.mockClear();

    key('keydown', 'a', { repeat: true });

    expect(context.oscillator.frequency.setValueAtTime).not.toHaveBeenCalled();
  });

  it('ignores unmapped keys', () => {
    const { contextFactory } = setup();

    key('keydown', 'z');
    key('keyup', 'z');

    expect(contextFactory).not.toHaveBeenCalled();
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { altKey: true }])(
    'ignores shortcut modifiers: $ctrlKey$metaKey$altKey',
    (modifier) => {
      const { contextFactory } = setup();

      key('keydown', 'a', modifier);

      expect(contextFactory).not.toHaveBeenCalled();
    },
  );

  it('does not change an active note for a modified mapped key', () => {
    const { context } = setup();
    key('keydown', 'a');
    context.oscillator.frequency.setValueAtTime.mockClear();
    context.gain.gain.linearRampToValueAtTime.mockClear();

    key('keydown', 's', { ctrlKey: true });

    expect(context.oscillator.frequency.setValueAtTime).not.toHaveBeenCalled();
    expect(context.gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
  });

  it('resumes suspended browser audio on a mapped keydown', () => {
    const { context } = setup('suspended');

    key('keydown', 'h');

    expect(context.resume).toHaveBeenCalledTimes(1);
    expect(context.oscillator.frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);
  });

  it('releases the active note when the window loses focus', () => {
    const { context } = setup();
    key('keydown', 'a');
    context.gain.gain.linearRampToValueAtTime.mockClear();

    window.dispatchEvent(new Event('blur'));

    expect(context.gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
  });

  it('removes all listeners when cleaned up', () => {
    const { contextFactory } = setup();
    cleanup?.();
    cleanup = undefined;

    key('keydown', 'a');
    window.dispatchEvent(new Event('blur'));

    expect(contextFactory).not.toHaveBeenCalled();
  });
});
