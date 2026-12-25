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
});
