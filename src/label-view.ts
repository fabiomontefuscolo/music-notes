import { createNoteElements, getPitchLabel, type VisualizationView } from './note-elements';
import type { KeyPitch } from './pitch';

export function renderLabelView(): VisualizationView {
  const stage = document.createElement('section');
  stage.className = 'now-playing';
  stage.setAttribute('aria-label', 'Now playing');
  stage.dataset.nowPlaying = '';
  stage.dataset.visualization = 'labels';
  stage.dataset.noteCount = '0';
  stage.dataset.density = 'empty';

  const idle = document.createElement('p');
  idle.className = 'now-playing-idle';
  idle.dataset.idle = '';
  idle.textContent = 'Press a mapped key to play.';

  const notesContainer = document.createElement('div');
  notesContainer.className = 'now-playing-notes';
  stage.append(idle, notesContainer);

  const notes = createNoteElements({
    container: notesContainer,
    createNote: createLabelNote,
    onReconcile(activeNoteCount, elements) {
      stage.dataset.noteCount = String(activeNoteCount);
      stage.dataset.density = densityFor(activeNoteCount);
      idle.hidden = activeNoteCount > 0 || elements.length > 0;
    },
  });

  return { element: stage, update: notes.update, destroy: notes.destroy };
}

function createLabelNote(pitch: KeyPitch): HTMLElement {
  const element = document.createElement('span');
  element.className = 'now-playing-note pitch-marker';
  element.dataset.midi = String(pitch.midi);
  element.dataset.pitchClass = String(pitch.midi % 12);
  element.textContent = getPitchLabel(pitch);
  return element;
}

function densityFor(noteCount: number): string {
  if (noteCount === 0) return 'empty';
  if (noteCount === 1) return 'single';
  if (noteCount <= 5) return 'group';
  return 'crowded';
}
