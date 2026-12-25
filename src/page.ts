import { KEY_PITCHES, type KeyPitch } from './pitch';

const RELEASE_MILLISECONDS = 500;

export interface InstrumentPageView {
  update(notes: readonly KeyPitch[]): void;
  destroy(): void;
}

export function renderInstrumentPage(root: HTMLElement): InstrumentPageView {
  root.classList.add('instrument-page');

  const heading = document.createElement('h1');
  heading.className = 'instrument-title';
  heading.textContent = 'Keyboard Instrument';

  const stage = document.createElement('section');
  stage.className = 'now-playing';
  stage.setAttribute('aria-label', 'Now playing');
  stage.dataset.nowPlaying = '';
  stage.dataset.noteCount = '0';
  stage.dataset.density = 'empty';

  const idle = document.createElement('p');
  idle.className = 'now-playing-idle';
  idle.dataset.idle = '';
  idle.textContent = 'Press a mapped key to play.';

  const notesContainer = document.createElement('div');
  notesContainer.className = 'now-playing-notes';
  stage.append(idle, notesContainer);

  const usage = document.createElement('p');
  usage.className = 'instrument-usage';
  usage.textContent =
    'Hold mapped keys to see and hear every active note. Uppercase labels are octave 4 and lowercase labels are octave 5. Colors identify pitch classes, released labels fade for half a second, and the idle prompt returns after the last one. Losing focus clears all notes.';

  const mappingDetails = document.createElement('details');
  mappingDetails.className = 'keyboard-mapping';
  const summary = document.createElement('summary');
  summary.textContent = 'Keyboard mapping';
  const mapping = document.createElement('ul');
  mapping.setAttribute('aria-label', 'Keyboard to pitch mapping');

  for (const { key, name } of KEY_PITCHES) {
    const item = document.createElement('li');
    const keyboardKey = document.createElement('kbd');
    keyboardKey.textContent = key === ';' ? ';' : key.toUpperCase();
    item.append(keyboardKey, document.createTextNode(` = ${name}`));
    mapping.append(item);
  }

  mappingDetails.append(summary, mapping);
  root.replaceChildren(heading, stage, usage, mappingDetails);

  const noteElements = new Map<number, HTMLElement>();
  const releaseTimers = new Map<number, ReturnType<typeof setTimeout>>();
  let activeNoteCount = 0;
  let destroyed = false;

  function updateIdle(): void {
    idle.hidden = activeNoteCount > 0 || noteElements.size > 0;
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
        updateIdle();
      }, RELEASE_MILLISECONDS);
      releaseTimers.set(midi, timer);
    }

    for (const pitch of notes) {
      let element = noteElements.get(pitch.midi);
      if (!element) {
        element = document.createElement('span');
        element.className = 'now-playing-note';
        element.dataset.midi = String(pitch.midi);
        element.dataset.pitchClass = String(pitch.midi % 12);
        element.textContent = getPitchLabel(pitch);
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

    const orderedElements = [...noteElements.entries()].sort(
      ([firstMidi], [secondMidi]) => firstMidi - secondMidi,
    );
    for (const [index, [, element]] of orderedElements.entries()) {
      const elementAtPosition = notesContainer.children.item(index);
      if (elementAtPosition !== element) {
        notesContainer.insertBefore(element, elementAtPosition);
      }
    }

    stage.dataset.noteCount = String(activeNoteCount);
    stage.dataset.density = densityFor(activeNoteCount);
    updateIdle();
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;

    for (const timer of releaseTimers.values()) clearTimeout(timer);
    releaseTimers.clear();
    noteElements.clear();
    notesContainer.replaceChildren();
    activeNoteCount = 0;
    stage.dataset.noteCount = '0';
    stage.dataset.density = 'empty';
    updateIdle();
  }

  return { update, destroy };
}

function getPitchLabel(pitch: KeyPitch): string {
  const pitchClassName = pitch.name.replace(/\d+$/, '');
  return pitch.midi >= 72 ? pitchClassName.toLowerCase() : pitchClassName;
}

function densityFor(noteCount: number): string {
  if (noteCount === 0) return 'empty';
  if (noteCount === 1) return 'single';
  if (noteCount <= 5) return 'group';
  return 'crowded';
}
