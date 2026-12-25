import { createNoteElements, getPitchLabel, type VisualizationView } from './note-elements';
import type { KeyPitch } from './pitch';

const STAFF_LINE_STEPS = [0, 2, 4, 6, 8] as const;
const E4_DIATONIC_INDEX = 4 * 7 + 2;
const NOTE_DIAMETER_IN_STAFF_SPACES = 0.46;
const STAFF_STEP_IN_STAFF_SPACES = 0.5;
const DIATONIC_LETTERS: Readonly<Record<string, number>> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  B: 6,
};

export function renderStaffView(): VisualizationView {
  const stage = document.createElement('section');
  stage.className = 'staff-playing';
  stage.setAttribute('aria-label', 'Now playing on treble staff');
  stage.dataset.visualization = 'staff';
  stage.dataset.noteCount = '0';

  const score = document.createElement('div');
  score.className = 'staff-score';
  score.dataset.staffScore = '';

  const lines = document.createElement('div');
  lines.className = 'staff-lines';
  lines.setAttribute('aria-hidden', 'true');
  for (const staffStep of STAFF_LINE_STEPS) {
    const line = document.createElement('span');
    line.className = 'staff-line';
    line.dataset.staffLine = '';
    line.dataset.staffStep = String(staffStep);
    line.style.setProperty('--staff-step', String(staffStep));
    lines.append(line);
  }

  const clef = document.createElement('span');
  clef.className = 'staff-clef';
  clef.dataset.staffClef = '';
  clef.setAttribute('aria-hidden', 'true');
  clef.textContent = '𝄞';

  const notesContainer = document.createElement('div');
  notesContainer.className = 'staff-notes';
  score.append(lines, clef, notesContainer);

  const idle = document.createElement('p');
  idle.className = 'staff-idle';
  idle.dataset.staffIdle = '';
  idle.textContent = 'Press a mapped key to play.';
  stage.append(score, idle);

  const notes = createNoteElements({
    container: notesContainer,
    createNote: createStaffNote,
    onReconcile(activeNoteCount, elements) {
      layoutChord(elements);
      stage.dataset.noteCount = String(activeNoteCount);
      idle.hidden = activeNoteCount > 0 || elements.length > 0;
    },
  });

  return { element: stage, update: notes.update, destroy: notes.destroy };
}

function createStaffNote(pitch: KeyPitch): HTMLElement {
  const staffStep = getStaffStep(pitch);
  const element = document.createElement('span');
  element.className = 'staff-note pitch-marker';
  element.dataset.midi = String(pitch.midi);
  element.dataset.pitchClass = String(pitch.midi % 12);
  element.dataset.staffStep = String(staffStep);
  element.style.setProperty('--staff-step', String(staffStep));
  if (staffStep === -2) element.dataset.ledger = 'true';
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', pitch.name);
  element.textContent = getPitchLabel(pitch);
  return element;
}

function getStaffStep(pitch: KeyPitch): number {
  const match = /^([A-G])#?(\d)$/.exec(pitch.name);
  if (!match) throw new Error(`Unsupported pitch name: ${pitch.name}`);
  const [, letter, octave] = match;
  return Number(octave) * 7 + DIATONIC_LETTERS[letter] - E4_DIATONIC_INDEX;
}

function layoutChord(elements: readonly HTMLElement[]): void {
  const placedNotes: Array<{ staffStep: number; slot: number }> = [];
  const assignedSlots: number[] = [];

  for (const element of elements) {
    const staffStep = Number(element.dataset.staffStep);
    let assignedSlot = 0;

    for (let distance = 0; ; distance += 1) {
      const candidates = distance === 0 ? [0] : [-distance, distance];
      const availableSlot = candidates.find((candidate) =>
        placedNotes.every(
          (note) =>
            note.slot !== candidate ||
            Math.abs(note.staffStep - staffStep) * STAFF_STEP_IN_STAFF_SPACES >=
              NOTE_DIAMETER_IN_STAFF_SPACES,
        ),
      );
      if (availableSlot !== undefined) {
        assignedSlot = availableSlot;
        break;
      }
    }

    placedNotes.push({ staffStep, slot: assignedSlot });
    assignedSlots.push(assignedSlot);
  }

  if (assignedSlots.length === 0) return;
  const clusterCenter = (Math.min(...assignedSlots) + Math.max(...assignedSlots)) / 2;
  for (const [index, element] of elements.entries()) {
    const centeredSlot = assignedSlots[index] - clusterCenter;
    element.dataset.noteSlot = String(centeredSlot);
    element.style.setProperty('--note-slot', String(centeredSlot));
  }
}
