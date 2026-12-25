import { renderLabelView } from './label-view';
import type { NoteView } from './note-elements';
import { KEY_PITCHES } from './pitch';

export type InstrumentPageView = NoteView;

type Visualization = 'labels' | 'staff';

export function renderInstrumentPage(root: HTMLElement): InstrumentPageView {
  root.classList.add('instrument-page');

  const heading = document.createElement('h1');
  heading.className = 'instrument-title';
  heading.textContent = 'Keyboard Instrument';

  const labelView = renderLabelView();
  const staffContainer = document.createElement('section');
  staffContainer.className = 'staff-playing';
  staffContainer.setAttribute('aria-label', 'Now playing on treble staff');
  staffContainer.dataset.visualization = 'staff';

  const visualizationChoices = document.createElement('div');
  visualizationChoices.className = 'visualization-choices';
  visualizationChoices.setAttribute('role', 'group');
  visualizationChoices.setAttribute('aria-label', 'Visualization');
  visualizationChoices.dataset.visualizationChoices = '';

  const choiceLabel = document.createElement('span');
  choiceLabel.className = 'visualization-choices-label';
  choiceLabel.textContent = 'Visualization';
  const labelsButton = createVisualizationButton('labels', 'Labels');
  const staffButton = createVisualizationButton('staff', 'Staff');
  visualizationChoices.append(choiceLabel, labelsButton, staffButton);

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
  root.replaceChildren(
    heading,
    visualizationChoices,
    labelView.element,
    staffContainer,
    usage,
    mappingDetails,
  );

  let destroyed = false;

  function selectVisualization(visualization: Visualization): void {
    if (destroyed) return;
    const labelsSelected = visualization === 'labels';
    labelView.element.hidden = !labelsSelected;
    staffContainer.hidden = labelsSelected;
    labelsButton.setAttribute('aria-pressed', String(labelsSelected));
    staffButton.setAttribute('aria-pressed', String(!labelsSelected));
  }

  const onLabelsClick = () => selectVisualization('labels');
  const onStaffClick = () => selectVisualization('staff');
  labelsButton.addEventListener('click', onLabelsClick);
  staffButton.addEventListener('click', onStaffClick);
  selectVisualization('labels');

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    labelsButton.removeEventListener('click', onLabelsClick);
    staffButton.removeEventListener('click', onStaffClick);
    labelView.destroy();
  }

  return { update: labelView.update, destroy };
}

function createVisualizationButton(
  visualization: Visualization,
  label: string,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visualization-choice';
  button.dataset.visualizationChoice = visualization;
  button.textContent = label;
  return button;
}
