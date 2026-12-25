import type { KeyPitch } from './pitch';

const RELEASE_MILLISECONDS = 500;

export interface NoteView {
  update(notes: readonly KeyPitch[]): void;
  destroy(): void;
}

export interface VisualizationView extends NoteView {
  element: HTMLElement;
}

interface NoteElementsOptions {
  container: HTMLElement;
  createNote(pitch: KeyPitch): HTMLElement;
  onReconcile(activeNoteCount: number, elements: readonly HTMLElement[]): void;
}

export function createNoteElements({
  container,
  createNote,
  onReconcile,
}: NoteElementsOptions): NoteView {
  const noteElements = new Map<number, HTMLElement>();
  const releaseTimers = new Map<number, ReturnType<typeof setTimeout>>();
  let activeNoteCount = 0;
  let destroyed = false;

  function reconcile(): void {
    const orderedElements = [...noteElements.entries()].sort(
      ([firstMidi], [secondMidi]) => firstMidi - secondMidi,
    );
    for (const [index, [, element]] of orderedElements.entries()) {
      const elementAtPosition = container.children.item(index);
      if (elementAtPosition !== element) {
        container.insertBefore(element, elementAtPosition);
      }
    }
    onReconcile(
      activeNoteCount,
      orderedElements.map(([, element]) => element),
    );
  }

  function update(notes: readonly KeyPitch[]): void {
    if (destroyed) return;

    const activeMidi = new Set<number>(notes.map(({ midi }) => midi));
    activeNoteCount = activeMidi.size;

    for (const [midi, element] of noteElements) {
      if (activeMidi.has(midi) || releaseTimers.has(midi)) continue;

      element.dataset.noteState = 'released';
      element.setAttribute('aria-hidden', 'true');
      const timer = setTimeout(() => {
        element.remove();
        noteElements.delete(midi);
        releaseTimers.delete(midi);
        reconcile();
      }, RELEASE_MILLISECONDS);
      releaseTimers.set(midi, timer);
    }

    for (const pitch of notes) {
      let element = noteElements.get(pitch.midi);
      if (!element) {
        element = createNote(pitch);
        noteElements.set(pitch.midi, element);
      }

      const releaseTimer = releaseTimers.get(pitch.midi);
      if (releaseTimer !== undefined) {
        clearTimeout(releaseTimer);
        releaseTimers.delete(pitch.midi);
      }
      element.dataset.noteState = 'active';
      element.removeAttribute('aria-hidden');
    }

    reconcile();
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;

    for (const timer of releaseTimers.values()) clearTimeout(timer);
    releaseTimers.clear();
    noteElements.clear();
    container.replaceChildren();
    activeNoteCount = 0;
    onReconcile(0, []);
  }

  reconcile();
  return { update, destroy };
}

export function getPitchLabel(pitch: KeyPitch): string {
  const pitchClassName = pitch.name.replace(/\d+$/, '');
  return pitch.midi >= 72 ? pitchClassName.toLowerCase() : pitchClassName;
}
