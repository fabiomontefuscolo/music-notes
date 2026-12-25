import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindKeyboardInstrument } from './app';
import { getFrequency, getPitchForKey } from './pitch';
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

function frequency(value: string) {
  const pitch = getPitchForKey(value);
  if (!pitch) throw new Error(`Missing test pitch: ${value}`);
  return getFrequency(pitch);
}

function clearEnvelopes(context: FakeAudioContext) {
  for (const gain of context.gains) {
    gain.gain.cancelScheduledValues.mockClear();
    gain.gain.setValueAtTime.mockClear();
    gain.gain.linearRampToValueAtTime.mockClear();
  }
}

describe('keyboard browser wiring', () => {
  it('plays and releases a mapped key through DOM events', () => {
    const { context } = setup();

    key('keydown', 'a');
    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenLastCalledWith(
      frequency('a'),
      10,
    );

    clearEnvelopes(context);
    key('keyup', 'a');
    expect(context.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
  });

  it('normalizes letter case for keydown and keyup', () => {
    const { context } = setup();

    key('keydown', 'H', { shiftKey: true });
    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);

    clearEnvelopes(context);
    key('keyup', 'h');
    expect(context.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
  });

  it('plays chord tones independently and releases only their own keys', () => {
    const { context } = setup();
    key('keydown', 'a');
    key('keydown', 's');
    key('keydown', 'd');

    expect(context.oscillators).toHaveLength(3);
    for (const [index, value] of ['a', 's', 'd'].entries()) {
      expect(context.oscillators[index].frequency.setValueAtTime).toHaveBeenCalledWith(
        frequency(value),
        10,
      );
    }

    clearEnvelopes(context);
    key('keyup', 's');

    expect(context.gains[1].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
    for (const index of [0, 2]) {
      expect(context.gains[index].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  it('ignores keyboard auto-repeat without altering other chord tones', () => {
    const { context } = setup();
    key('keydown', 'a');
    key('keydown', 's');
    for (const oscillator of context.oscillators) oscillator.frequency.setValueAtTime.mockClear();
    clearEnvelopes(context);

    key('keydown', 'a', { repeat: true });

    expect(context.oscillators).toHaveLength(2);
    for (const oscillator of context.oscillators) {
      expect(oscillator.frequency.setValueAtTime).not.toHaveBeenCalled();
    }
    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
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
    context.oscillators[0].frequency.setValueAtTime.mockClear();
    clearEnvelopes(context);

    key('keydown', 's', { ctrlKey: true });

    expect(context.oscillators).toHaveLength(1);
    expect(context.oscillators[0].frequency.setValueAtTime).not.toHaveBeenCalled();
    expect(context.gains[0].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
  });

  it('resumes suspended browser audio on a mapped keydown', () => {
    const { context } = setup('suspended');

    key('keydown', 'h');

    expect(context.resume).toHaveBeenCalledTimes(1);
    expect(context.oscillators[0].frequency.setValueAtTime).toHaveBeenLastCalledWith(440, 10);
  });

  it('releases every active note on blur and stays silent when focus returns', () => {
    const { context } = setup();
    key('keydown', 'a');
    key('keydown', 's');
    key('keydown', 'd');
    clearEnvelopes(context);

    window.dispatchEvent(new Event('blur'));

    expect(context.gains).toHaveLength(3);
    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));
      expect(gain.gain.value).toBe(0);
    }

    clearEnvelopes(context);
    window.dispatchEvent(new Event('focus'));
    key('keyup', 'a');
    key('keyup', 's');
    key('keyup', 'd');

    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
      expect(gain.gain.value).toBe(0);
    }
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
