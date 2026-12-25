import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindKeyboardInstrument } from './app';
import { renderInstrumentPage } from './page';
import { getFrequency, getPitchForKey } from './pitch';
import { FakeAudioContext } from './test/fake-audio-context';

let cleanup: (() => void) | undefined;

afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  document.body.replaceChildren();
  if (vi.isFakeTimers()) expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});

function setup(state: AudioContextState = 'running') {
  const context = new FakeAudioContext();
  context.state = state;
  const contextFactory = vi.fn(() => context.asAudioContext());
  cleanup = bindKeyboardInstrument(window, contextFactory);
  return { context, contextFactory };
}

function setupVisualIntegration() {
  vi.useFakeTimers();
  const context = new FakeAudioContext();
  context.state = 'running';
  const root = document.createElement('main');
  document.body.append(root);
  const view = renderInstrumentPage(root);
  const unbind = bindKeyboardInstrument(window, () => context.asAudioContext(), view);
  cleanup = () => {
    unbind();
    root.remove();
  };
  return { root, context };
}

function key(type: 'keydown' | 'keyup', value: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent(type, { key: value, ...init }));
}

function frequency(value: string) {
  const pitch = getPitchForKey(value);
  if (!pitch) throw new Error(`Missing test pitch: ${value}`);
  return getFrequency(pitch);
}

function activeNoteNames(root: HTMLElement): Array<string | null> {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-visualization="labels"] [data-note-state="active"]',
    ),
    (element) => element.textContent,
  );
}

function activeStaffNoteNames(root: HTMLElement): Array<string | null> {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-visualization="staff"] .staff-note[data-note-state="active"]',
    ),
    (element) => element.textContent,
  );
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

describe('now-playing browser integration', () => {
  it('shows a mapped accidental and restores a replayed note during its fade', () => {
    const { root } = setupVisualIntegration();
    const idle = root.querySelector<HTMLElement>('[data-idle]');
    expect(idle?.hidden).toBe(false);

    key('keydown', 'w');
    const originalNote = root.querySelector<HTMLElement>('[data-midi="61"]');
    expect(activeNoteNames(root)).toEqual(['C#']);
    expect(idle?.hidden).toBe(true);

    key('keyup', 'w');
    expect(activeNoteNames(root)).toEqual([]);
    vi.advanceTimersByTime(250);
    key('keydown', 'w');
    vi.advanceTimersByTime(500);

    expect(root.querySelector<HTMLElement>('[data-midi="61"]')).toBe(originalNote);
    expect(activeNoteNames(root)).toEqual(['C#']);
    key('keyup', 'w');
    vi.advanceTimersByTime(500);
    expect(idle?.hidden).toBe(false);
  });

  it('updates chords in pitch order and releases only their own labels', () => {
    const { root } = setupVisualIntegration();
    key('keydown', 'd');
    key('keydown', 'a');
    key('keydown', 's');
    expect(activeNoteNames(root)).toEqual(['C', 'D', 'E']);

    key('keyup', 's');

    expect(activeNoteNames(root)).toEqual(['C', 'E']);
    expect(root.querySelector('[data-midi="62"]')?.getAttribute('data-note-state')).toBe(
      'released',
    );
    vi.advanceTimersByTime(500);
    expect(root.querySelector('[data-midi="62"]')).toBeNull();
    expect(activeNoteNames(root)).toEqual(['C', 'E']);
  });

  it.each([
    { releasedKey: 'a', releasedMidi: 60, remainingName: 'c' },
    { releasedKey: 'k', releasedMidi: 72, remainingName: 'C' },
  ])('releases $releasedKey without altering the other octave', ({ releasedKey, releasedMidi, remainingName }) => {
    const { root } = setupVisualIntegration();
    key('keydown', 'a');
    key('keydown', 'k');
    expect(activeNoteNames(root)).toEqual(['C', 'c']);

    key('keyup', releasedKey);

    expect(activeNoteNames(root)).toEqual([remainingName]);
    expect(root.querySelector(`[data-midi="${releasedMidi}"]`)?.getAttribute('data-note-state')).toBe(
      'released',
    );
    vi.advanceTimersByTime(499);
    expect(root.querySelector(`[data-midi="${releasedMidi}"]`)).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(root.querySelector(`[data-midi="${releasedMidi}"]`)).toBeNull();
    expect(activeNoteNames(root)).toEqual([remainingName]);
  });

  it('fades every label on blur and stays idle after focus returns', () => {
    const { root } = setupVisualIntegration();
    key('keydown', 'a');
    key('keydown', 's');

    window.dispatchEvent(new Event('blur'));

    expect(activeNoteNames(root)).toEqual([]);
    vi.advanceTimersByTime(500);
    expect(root.querySelectorAll('[data-midi]')).toHaveLength(0);
    expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(false);

    window.dispatchEvent(new Event('focus'));
    key('keyup', 'a');
    key('keyup', 's');
    expect(activeNoteNames(root)).toEqual([]);
    expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(false);
  });

  it('does not alter the displayed note for repeat, modified, or unmapped input', () => {
    const { root } = setupVisualIntegration();
    key('keydown', 'a');
    const originalNote = root.querySelector<HTMLElement>('[data-midi="60"]');

    key('keydown', 'a', { repeat: true });
    key('keydown', 's', { ctrlKey: true });
    key('keydown', 's', { metaKey: true });
    key('keydown', 's', { altKey: true });
    key('keydown', 'z');
    key('keyup', 'z');

    expect(activeNoteNames(root)).toEqual(['C']);
    expect(root.querySelector<HTMLElement>('[data-midi="60"]')).toBe(originalNote);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('switches between Staff and Labels without altering a sounding chord', () => {
    const { root, context } = setupVisualIntegration();
    const labelsButton = root.querySelector<HTMLButtonElement>(
      '[data-visualization-choice="labels"]',
    );
    const staffButton = root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]');
    key('keydown', 'a');
    key('keydown', 'e');
    key('keydown', 'g');
    context.createOscillator.mockClear();
    context.createGain.mockClear();
    clearEnvelopes(context);
    for (const oscillator of context.oscillators) {
      oscillator.frequency.setValueAtTime.mockClear();
      oscillator.start.mockClear();
    }

    staffButton?.click();

    expect(activeStaffNoteNames(root)).toEqual(['C', 'D#', 'G']);
    expect(context.createOscillator).not.toHaveBeenCalled();
    expect(context.createGain).not.toHaveBeenCalled();
    for (const oscillator of context.oscillators) {
      expect(oscillator.frequency.setValueAtTime).not.toHaveBeenCalled();
      expect(oscillator.start).not.toHaveBeenCalled();
    }
    for (const gain of context.gains) {
      expect(gain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
      expect(gain.gain.cancelScheduledValues).not.toHaveBeenCalled();
    }

    labelsButton?.click();

    expect(activeNoteNames(root)).toEqual(['C', 'D#', 'G']);
    expect(activeStaffNoteNames(root)).toEqual(['C', 'D#', 'G']);
    expect(context.createOscillator).not.toHaveBeenCalled();
    expect(context.createGain).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    key('keyup', 'e');
    expect(context.gains[1].gain.linearRampToValueAtTime).toHaveBeenCalledWith(
      0,
      expect.any(Number),
    );
    for (const index of [0, 2]) {
      expect(context.gains[index].gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    }
  });

  it('fades every staff circle on blur and restores the empty staff', () => {
    const { root } = setupVisualIntegration();
    root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]')?.click();
    key('keydown', 'a');
    key('keydown', 'e');
    key('keydown', 'g');
    expect(activeStaffNoteNames(root)).toEqual(['C', 'D#', 'G']);

    window.dispatchEvent(new Event('blur'));

    expect(activeStaffNoteNames(root)).toEqual([]);
    expect(root.querySelectorAll('.staff-note[data-note-state="released"]')).toHaveLength(3);
    vi.advanceTimersByTime(500);
    expect(root.querySelectorAll('.staff-note')).toHaveLength(0);
    expect(root.querySelector<HTMLElement>('[data-staff-idle]')?.hidden).toBe(false);
    expect(root.querySelectorAll('[data-staff-line]')).toHaveLength(5);

    window.dispatchEvent(new Event('focus'));
    key('keyup', 'a');
    key('keyup', 'e');
    key('keyup', 'g');
    expect(activeStaffNoteNames(root)).toEqual([]);
  });

  it('destroys the view and ignores later events when cleaned up', () => {
    const { root } = setupVisualIntegration();
    key('keydown', 'a');
    expect(activeNoteNames(root)).toEqual(['C']);

    cleanup?.();
    cleanup = undefined;
    key('keyup', 'a');
    key('keydown', 's');
    window.dispatchEvent(new Event('blur'));

    expect(activeNoteNames(root)).toEqual([]);
    expect(root.querySelectorAll('[data-midi]')).toHaveLength(0);
    expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});
