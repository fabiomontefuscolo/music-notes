import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderInstrumentPage } from './page';
import { getPitchForKey, KEY_PITCHES, type KeyPitch } from './pitch';

const renderedViews: Array<ReturnType<typeof renderInstrumentPage>> = [];

function setupPage() {
  const root = document.createElement('main');
  const view = renderInstrumentPage(root);
  renderedViews.push(view);
  return { root, view };
}

afterEach(() => {
  for (const view of renderedViews) {
    if ('destroy' in view && typeof view.destroy === 'function') view.destroy();
  }
  renderedViews.length = 0;
  if (vi.isFakeTimers()) expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});

function pitches(...keys: string[]): KeyPitch[] {
  return keys.map((key) => {
    const pitch = getPitchForKey(key);
    if (!pitch) throw new Error(`Missing test pitch: ${key}`);
    return pitch;
  });
}

function activeNoteElements(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-visualization="labels"] [data-note-state="active"]',
    ),
  );
}

function activeNoteNames(root: HTMLElement): Array<string | null> {
  return activeNoteElements(root).map((element) => element.textContent);
}

function noteElement(root: HTMLElement, pitch: KeyPitch): HTMLElement | null {
  return root.querySelector<HTMLElement>(
    `[data-visualization="labels"] [data-midi="${pitch.midi}"]`,
  );
}

describe('instrument page', () => {
  it('retains usage instructions and every shared key mapping as secondary content', () => {
    const { root } = setupPage();

    expect(root.querySelector('h1')?.textContent).toBe('Keyboard Instrument');
    expect(root.textContent).toContain(
      'Hold mapped keys to see and hear every active note. Uppercase labels are octave 4 and lowercase labels are octave 5. Colors identify pitch classes, released labels fade for half a second, and the idle prompt returns after the last one. Losing focus clears all notes.',
    );
    expect(root.querySelector('details summary')?.textContent).toBe('Keyboard mapping');
    expect(Array.from(root.querySelectorAll('li'), (item) => item.textContent)).toEqual(
      KEY_PITCHES.map(
        ({ key, name }) => `${key === ';' ? ';' : key.toUpperCase()} = ${name}`,
      ),
    );
    expect(root.querySelector('svg, canvas, [data-note-history]')).toBeNull();
  });

  it('defaults to Labels with native visualization buttons', () => {
    const { root } = setupPage();

    const group = root.querySelector<HTMLElement>('[data-visualization-choices]');
    const labels = root.querySelector<HTMLButtonElement>('[data-visualization-choice="labels"]');
    const staff = root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]');
    expect(group?.getAttribute('role')).toBe('group');
    expect(group?.getAttribute('aria-label')).toBe('Visualization');
    expect(labels?.type).toBe('button');
    expect(staff?.type).toBe('button');
    expect(labels?.textContent).toBe('Labels');
    expect(staff?.textContent).toBe('Staff');
    expect(labels?.getAttribute('aria-pressed')).toBe('true');
    expect(staff?.getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector<HTMLElement>('[data-visualization="labels"]')?.hidden).toBe(false);
    expect(root.querySelector<HTMLElement>('[data-visualization="staff"]')?.hidden).toBe(true);
  });

  it('switches between mounted label and staff stages', () => {
    const { root } = setupPage();
    const labels = root.querySelector<HTMLButtonElement>('[data-visualization-choice="labels"]');
    const staff = root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]');
    const labelStage = root.querySelector<HTMLElement>('[data-visualization="labels"]');
    const staffStage = root.querySelector<HTMLElement>('[data-visualization="staff"]');

    staff?.click();
    expect(labelStage?.hidden).toBe(true);
    expect(staffStage?.hidden).toBe(false);
    expect(labels?.getAttribute('aria-pressed')).toBe('false');
    expect(staff?.getAttribute('aria-pressed')).toBe('true');

    labels?.click();
    expect(labelStage?.hidden).toBe(false);
    expect(staffStage?.hidden).toBe(true);
    expect(labels?.getAttribute('aria-pressed')).toBe('true');
    expect(staff?.getAttribute('aria-pressed')).toBe('false');
  });

  it('does not restore a Staff selection in a new page', () => {
    const { root } = setupPage();
    root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]')?.click();

    const { root: reloadedRoot } = setupPage();
    expect(
      reloadedRoot
        .querySelector<HTMLButtonElement>('[data-visualization-choice="labels"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('true');
    expect(reloadedRoot.querySelector<HTMLElement>('[data-visualization="labels"]')?.hidden).toBe(
      false,
    );
    expect(reloadedRoot.querySelector<HTMLElement>('[data-visualization="staff"]')?.hidden).toBe(
      true,
    );
  });

  it('removes visualization listeners on destroy', () => {
    const { root, view } = setupPage();
    const labels = root.querySelector<HTMLButtonElement>('[data-visualization-choice="labels"]');
    const staff = root.querySelector<HTMLButtonElement>('[data-visualization-choice="staff"]');
    staff?.click();

    view.destroy();
    labels?.click();

    expect(staff?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector<HTMLElement>('[data-visualization="staff"]')?.hidden).toBe(false);
    expect(root.querySelector<HTMLElement>('[data-visualization="labels"]')?.hidden).toBe(true);
  });

  it('opens with an idle now-playing stage and no pitch labels', () => {
    const { root } = setupPage();

    const stage = root.querySelector<HTMLElement>('[data-now-playing]');
    expect(stage?.getAttribute('aria-label')).toBe('Now playing');
    expect(stage?.dataset.noteCount).toBe('0');
    expect(stage?.dataset.density).toBe('empty');
    expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(false);
    expect(activeNoteNames(root)).toEqual([]);
  });

  it.each([
    ['a', 'C'],
    ['w', 'C#'],
    ['k', 'c'],
    ['o', 'c#'],
  ])('shows the case-based pitch label for %s', (key, expectedName) => {
    const { root, view } = setupPage();

    view.update(pitches(key));

    expect(activeNoteNames(root)).toEqual([expectedName]);
    expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(true);
    const stage = root.querySelector<HTMLElement>('[data-now-playing]');
    expect(stage?.dataset.noteCount).toBe('1');
    expect(stage?.dataset.density).toBe('single');
  });

  it('sorts chords by pitch and reuses unchanged note elements', () => {
    const { root, view } = setupPage();
    view.update(pitches('d', 'a'));
    const originalC = noteElement(root, pitches('a')[0]);
    const originalE = noteElement(root, pitches('d')[0]);

    view.update(pitches('s', 'd', 'a'));

    expect(activeNoteNames(root)).toEqual(['C', 'D', 'E']);
    expect(noteElement(root, pitches('a')[0])).toBe(originalC);
    expect(noteElement(root, pitches('d')[0])).toBe(originalE);
    const stage = root.querySelector<HTMLElement>('[data-now-playing]');
    expect(stage?.dataset.noteCount).toBe('3');
    expect(stage?.dataset.density).toBe('group');
  });

  it('renders all seventeen pitches and all twelve pitch-class identities', () => {
    const { root, view } = setupPage();

    view.update([...KEY_PITCHES].reverse());

    expect(activeNoteNames(root)).toEqual([
      'C',
      'C#',
      'D',
      'D#',
      'E',
      'F',
      'F#',
      'G',
      'G#',
      'A',
      'A#',
      'B',
      'c',
      'c#',
      'd',
      'd#',
      'e',
    ]);
    const pitchClasses = activeNoteElements(root).map((element) => element.dataset.pitchClass);
    expect(new Set(pitchClasses)).toEqual(
      new Set(Array.from({ length: 12 }, (_, pitchClass) => String(pitchClass))),
    );
    const stage = root.querySelector<HTMLElement>('[data-now-playing]');
    expect(stage?.dataset.noteCount).toBe('17');
    expect(stage?.dataset.density).toBe('crowded');
  });

  it('shares pitch-class colors across octaves but not between accidentals', () => {
    const { root, view } = setupPage();
    view.update(pitches('a', 'w', 'k', 'o'));

    expect(noteElement(root, pitches('a')[0])?.dataset.pitchClass).toBe('0');
    expect(noteElement(root, pitches('k')[0])?.dataset.pitchClass).toBe('0');
    expect(noteElement(root, pitches('w')[0])?.dataset.pitchClass).toBe('1');
    expect(noteElement(root, pitches('o')[0])?.dataset.pitchClass).toBe('1');
  });

  describe('release lifecycle', () => {
    it('fades only the released chord tone and removes it after 500 ms', () => {
      vi.useFakeTimers();
      const { root, view } = setupPage();
      const [c, d, e] = pitches('a', 's', 'd');
      view.update([c, d, e]);
      const cElement = noteElement(root, c);
      const dElement = noteElement(root, d);
      const eElement = noteElement(root, e);

      view.update([c, e]);

      expect(activeNoteNames(root)).toEqual(['C', 'E']);
      expect(noteElement(root, c)).toBe(cElement);
      expect(noteElement(root, e)).toBe(eElement);
      expect(cElement?.dataset.noteState).toBe('active');
      expect(eElement?.dataset.noteState).toBe('active');
      expect(noteElement(root, d)).toBe(dElement);
      expect(dElement?.dataset.noteState).toBe('released');
      expect(dElement?.getAttribute('aria-hidden')).toBe('true');

      vi.advanceTimersByTime(499);
      expect(noteElement(root, d)).toBe(dElement);
      vi.advanceTimersByTime(1);

      expect(noteElement(root, d)).toBeNull();
      expect(activeNoteNames(root)).toEqual(['C', 'E']);
      expect(root.querySelector<HTMLElement>('[data-idle]')?.hidden).toBe(true);
    });

    it('restores the idle prompt only after the final note fades', () => {
      vi.useFakeTimers();
      const { root, view } = setupPage();
      const [c] = pitches('a');
      const idle = root.querySelector<HTMLElement>('[data-idle]');
      view.update([c]);

      view.update([]);

      expect(idle?.hidden).toBe(true);
      expect(activeNoteNames(root)).toEqual([]);
      vi.advanceTimersByTime(499);
      expect(noteElement(root, c)).not.toBeNull();
      expect(idle?.hidden).toBe(true);
      vi.advanceTimersByTime(1);
      expect(noteElement(root, c)).toBeNull();
      expect(idle?.hidden).toBe(false);
    });

    it.each([
      { releasedKey: 'a', remainingKey: 'k', remainingName: 'c' },
      { releasedKey: 'k', remainingKey: 'a', remainingName: 'C' },
    ])('releases $releasedKey independently of $remainingKey', ({ releasedKey, remainingKey, remainingName }) => {
      vi.useFakeTimers();
      const { root, view } = setupPage();
      const releasedPitch = pitches(releasedKey)[0];
      const remainingPitch = pitches(remainingKey)[0];
      view.update(pitches('a', 'k'));
      const remainingElement = noteElement(root, remainingPitch);
      expect(activeNoteNames(root)).toEqual(['C', 'c']);

      view.update([remainingPitch]);

      expect(activeNoteNames(root)).toEqual([remainingName]);
      expect(noteElement(root, remainingPitch)).toBe(remainingElement);
      expect(remainingElement?.dataset.noteState).toBe('active');
      expect(noteElement(root, releasedPitch)?.dataset.noteState).toBe('released');
      vi.advanceTimersByTime(499);
      expect(noteElement(root, releasedPitch)).not.toBeNull();
      vi.advanceTimersByTime(1);
      expect(noteElement(root, releasedPitch)).toBeNull();
      expect(activeNoteNames(root)).toEqual([remainingName]);
    });

    it('cancels a pending removal when the same note is replayed', () => {
      vi.useFakeTimers();
      const { root, view } = setupPage();
      const [c] = pitches('a');
      view.update([c]);
      const originalElement = noteElement(root, c);
      view.update([]);
      vi.advanceTimersByTime(250);

      view.update([c]);

      expect(noteElement(root, c)).toBe(originalElement);
      expect(originalElement?.dataset.noteState).toBe('active');
      expect(originalElement?.getAttribute('aria-hidden')).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(500);
      expect(noteElement(root, c)).toBe(originalElement);
      expect(activeNoteNames(root)).toEqual(['C']);
    });

    it('cancels release timers and is safe to destroy more than once', () => {
      vi.useFakeTimers();
      const { view } = setupPage();
      view.update(pitches('a'));
      view.update([]);
      expect(vi.getTimerCount()).toBe(2);

      view.destroy();
      view.destroy();

      expect(vi.getTimerCount()).toBe(0);
      expect(() => vi.runAllTimers()).not.toThrow();
    });
  });
});
