import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VisualizationView } from './note-elements';
import { getPitchForKey, type KeyPitch } from './pitch';
import { renderStaffView } from './staff-view';

const renderedViews: VisualizationView[] = [];

function setupStaff() {
  const root = document.createElement('main');
  const view = renderStaffView();
  root.append(view.element);
  renderedViews.push(view);
  return { root, view };
}

afterEach(() => {
  for (const view of renderedViews) view.destroy();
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

function staffNote(root: HTMLElement, key: string): HTMLElement | null {
  const pitch = pitches(key)[0];
  return root.querySelector<HTMLElement>(`.staff-note[data-midi="${pitch.midi}"]`);
}

function activeStaffNames(root: HTMLElement): Array<string | null> {
  return Array.from(
    root.querySelectorAll<HTMLElement>('.staff-note[data-note-state="active"]'),
    (element) => element.textContent,
  );
}

function staffCircles(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>('.staff-note'), (element) => ({
    midi: Number(element.dataset.midi),
    staffStep: Number(element.dataset.staffStep),
    slot: Number(element.dataset.noteSlot),
  }));
}

function expectCenteredCluster(root: HTMLElement): void {
  const slots = staffCircles(root).map(({ slot }) => slot);
  expect(slots.every(Number.isFinite)).toBe(true);
  expect(Math.min(...slots) + Math.max(...slots)).toBeCloseTo(0);
}

function expectSeparatedCircles(root: HTMLElement): void {
  const circles = staffCircles(root);
  for (const [firstIndex, first] of circles.entries()) {
    expect(Number.isFinite(first.slot)).toBe(true);
    for (const second of circles.slice(firstIndex + 1)) {
      const horizontalDistance = first.slot - second.slot;
      const verticalDistance = (first.staffStep - second.staffStep) / 2;
      const distanceSquared = horizontalDistance ** 2 + verticalDistance ** 2;
      expect(
        distanceSquared,
        `MIDI ${first.midi} and ${second.midi} circles intersect`,
      ).toBeGreaterThanOrEqual(0.46 ** 2);
    }
  }
}

describe('staff visualization', () => {
  it('shows an empty five-line treble staff with E4 and F5 boundaries', () => {
    const { root } = setupStaff();

    expect(root.querySelector<HTMLElement>('[data-visualization="staff"]')).not.toBeNull();
    expect(root.querySelector<HTMLElement>('[data-visualization="staff"]')?.getAttribute('aria-label')).toBe(
      'Now playing on treble staff',
    );
    expect(
      Array.from(root.querySelectorAll<HTMLElement>('[data-staff-line]'), (line) =>
        Number(line.dataset.staffStep),
      ),
    ).toEqual([0, 2, 4, 6, 8]);
    expect(root.querySelector('[data-staff-clef]')?.textContent).toBe('𝄞');
    expect(root.querySelector<HTMLElement>('[data-staff-idle]')?.hidden).toBe(false);
    expect(activeStaffNames(root)).toEqual([]);
  });

  it('places natural notes on their treble lines and spaces', () => {
    const { root, view } = setupStaff();

    view.update(pitches('d', 'f', 'k', ';'));

    expect(staffNote(root, 'd')?.dataset.staffStep).toBe('0');
    expect(staffNote(root, 'f')?.dataset.staffStep).toBe('1');
    expect(staffNote(root, 'k')?.dataset.staffStep).toBe('5');
    expect(staffNote(root, ';')?.dataset.staffStep).toBe('7');
    expect(activeStaffNames(root)).toEqual(['E', 'F', 'c', 'e']);
  });

  it('uses one C4 ledger line and fixed letter positions below the staff', () => {
    const { root, view } = setupStaff();

    view.update(pitches('a', 'w', 's', 'e'));

    expect(staffNote(root, 'a')?.dataset.staffStep).toBe('-2');
    expect(staffNote(root, 'a')?.dataset.ledger).toBe('true');
    expect(staffNote(root, 'w')?.dataset.staffStep).toBe('-2');
    expect(staffNote(root, 'w')?.dataset.ledger).toBe('true');
    expect(staffNote(root, 's')?.dataset.staffStep).toBe('-1');
    expect(staffNote(root, 'e')?.dataset.staffStep).toBe('-1');
    expect(staffNote(root, 'e')?.dataset.ledger).toBeUndefined();
    expect(activeStaffNames(root)).toEqual(['C', 'C#', 'D', 'D#']);
  });

  it('uses case labels, exact accessible names, and shared pitch-class colors', () => {
    const { root, view } = setupStaff();

    view.update(pitches('a', 'w', 'k', 'o'));

    expect(activeStaffNames(root)).toEqual(['C', 'C#', 'c', 'c#']);
    for (const key of ['a', 'w', 'k', 'o']) {
      const note = staffNote(root, key);
      expect(note?.getAttribute('aria-label')).toBe(pitches(key)[0].name);
      expect(note?.classList.contains('pitch-marker')).toBe(true);
    }
    expect(staffNote(root, 'a')?.dataset.pitchClass).toBe('0');
    expect(staffNote(root, 'k')?.dataset.pitchClass).toBe('0');
    expect(staffNote(root, 'w')?.dataset.pitchClass).toBe('1');
    expect(staffNote(root, 'o')?.dataset.pitchClass).toBe('1');
  });

  it('spells a C-minor triad with fixed sharps', () => {
    const { root, view } = setupStaff();

    view.update(pitches('a', 'e', 'g'));

    expect(activeStaffNames(root)).toEqual(['C', 'D#', 'G']);
    expect(staffNote(root, 'e')?.dataset.staffStep).toBe('-1');
    expect(root.textContent).not.toContain('Eb');
  });

  it('centers stacked chord tones instead of spreading them into a sequence', () => {
    const { root, view } = setupStaff();

    view.update(pitches('a', 'd', 'g'));

    expect(staffCircles(root).map(({ slot }) => slot)).toEqual([0, 0, 0]);
    expectCenteredCluster(root);
    expectSeparatedCircles(root);
  });

  it('aligns adjacent notes vertically and offsets same-position accidentals', () => {
    const { root, view } = setupStaff();

    view.update(pitches('a', 'w', 's', 'd'));

    const slots = new Map(staffCircles(root).map(({ midi, slot }) => [midi, slot]));
    expect(slots.get(62)).toBe(slots.get(60));
    expect(slots.get(64)).toBe(slots.get(60));
    expect(slots.get(61)).not.toBe(slots.get(60));
    expectCenteredCluster(root);
    expectSeparatedCircles(root);
  });

  it('keeps all seventeen circles logically separated in one centered cluster', () => {
    const { root, view } = setupStaff();

    view.update(pitches(...'a w s e d f t g y h u j k o l p ;'.split(' ')));

    expect(staffCircles(root)).toHaveLength(17);
    expect(new Set(staffCircles(root).map(({ slot }) => slot)).size).toBe(2);
    expectCenteredCluster(root);
    expectSeparatedCircles(root);
  });

  it('keeps the chord layout unchanged while a note fades', () => {
    vi.useFakeTimers();
    const { root, view } = setupStaff();
    view.update(pitches('a', 'w', 's', 'd'));
    const originalSlots = staffCircles(root).map(({ midi, slot }) => ({ midi, slot }));

    view.update(pitches('a', 's', 'd'));

    expect(staffCircles(root).map(({ midi, slot }) => ({ midi, slot }))).toEqual(originalSlots);
    vi.advanceTimersByTime(499);
    expect(staffCircles(root).map(({ midi, slot }) => ({ midi, slot }))).toEqual(originalSlots);
    vi.advanceTimersByTime(1);
    expect(staffCircles(root)).toHaveLength(3);
    expectCenteredCluster(root);
    expectSeparatedCircles(root);
  });

  it('fades only the released chord tone and removes it after 500 ms', () => {
    vi.useFakeTimers();
    const { root, view } = setupStaff();
    view.update(pitches('a', 'e', 'g'));
    const cElement = staffNote(root, 'a');
    const accidentalElement = staffNote(root, 'e');
    const gElement = staffNote(root, 'g');
    const originalSlots = staffCircles(root).map(({ midi, slot }) => ({ midi, slot }));

    view.update(pitches('a', 'g'));

    expect(activeStaffNames(root)).toEqual(['C', 'G']);
    expect(staffNote(root, 'a')).toBe(cElement);
    expect(staffNote(root, 'g')).toBe(gElement);
    expect(accidentalElement?.dataset.noteState).toBe('released');
    expect(accidentalElement?.getAttribute('aria-hidden')).toBe('true');
    expect(staffCircles(root).map(({ midi, slot }) => ({ midi, slot }))).toEqual(originalSlots);

    vi.advanceTimersByTime(499);
    expect(staffNote(root, 'e')).toBe(accidentalElement);
    vi.advanceTimersByTime(1);
    expect(staffNote(root, 'e')).toBeNull();
    expect(activeStaffNames(root)).toEqual(['C', 'G']);
    expect(root.querySelector<HTMLElement>('[data-staff-idle]')?.hidden).toBe(true);
  });

  it('cancels removal when a fading staff note is replayed', () => {
    vi.useFakeTimers();
    const { root, view } = setupStaff();
    view.update(pitches('a'));
    const originalElement = staffNote(root, 'a');
    view.update([]);
    vi.advanceTimersByTime(250);

    view.update(pitches('a'));

    expect(staffNote(root, 'a')).toBe(originalElement);
    expect(originalElement?.dataset.noteState).toBe('active');
    expect(originalElement?.getAttribute('aria-hidden')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(500);
    expect(activeStaffNames(root)).toEqual(['C']);
  });

  it('keeps the staff visible and restores idle only after the final fade', () => {
    vi.useFakeTimers();
    const { root, view } = setupStaff();
    const idle = root.querySelector<HTMLElement>('[data-staff-idle]');
    view.update(pitches('a'));
    expect(idle?.hidden).toBe(true);

    view.update([]);

    expect(idle?.hidden).toBe(true);
    vi.advanceTimersByTime(499);
    expect(staffNote(root, 'a')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(staffNote(root, 'a')).toBeNull();
    expect(idle?.hidden).toBe(false);
    expect(root.querySelectorAll('[data-staff-line]')).toHaveLength(5);
  });

  it('uses compact spheres with highlights and shading', () => {
    const stylesheet = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8');

    expect(stylesheet).toContain('--staff-note-size: calc(var(--staff-space) * 0.46);');
    expect(stylesheet).toMatch(/\.staff-note\s*\{[^}]*background-image:\s*radial-gradient/);
    expect(stylesheet).toMatch(/\.staff-note\s*\{[^}]*box-shadow:\s*inset/);
  });

  it('positions the idle prompt independently of staff centering', () => {
    const stylesheet = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8');

    expect(stylesheet).toMatch(/\.staff-playing\s*\{[^}]*position:\s*relative/);
    expect(stylesheet).toMatch(/\.staff-idle\s*\{[^}]*position:\s*absolute/);
    expect(stylesheet).toMatch(/\.staff-idle\s*\{[^}]*bottom:\s*clamp\(/);
  });

  it('disables staff transitions when reduced motion is requested', () => {
    const stylesheet = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8');
    const reducedMotionStyles = stylesheet.split('@media (prefers-reduced-motion: reduce)')[1];

    expect(reducedMotionStyles).toBeDefined();
    expect(reducedMotionStyles).toContain('.staff-note');
    expect(reducedMotionStyles).toMatch(/\.staff-note[^{}]*\{[^}]*transition:\s*none/);
  });

  it('cancels timers and ignores updates after destruction', () => {
    vi.useFakeTimers();
    const { root, view } = setupStaff();
    view.update(pitches('a'));
    view.update([]);
    expect(vi.getTimerCount()).toBe(1);

    view.destroy();
    view.update(pitches('a'));
    view.destroy();

    expect(vi.getTimerCount()).toBe(0);
    expect(root.querySelectorAll('.staff-note')).toHaveLength(0);
    expect(root.querySelector<HTMLElement>('[data-staff-idle]')?.hidden).toBe(false);
    expect(() => vi.runAllTimers()).not.toThrow();
  });
});
