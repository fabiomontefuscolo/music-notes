import { KEY_PITCHES } from './pitch';

export function renderInstrumentPage(root: HTMLElement): void {
  const heading = document.createElement('h1');
  heading.textContent = 'Keyboard Instrument';

  const usage = document.createElement('p');
  usage.textContent =
    'Hold one or more mapped keys to play notes together. Release a key to stop only its note; losing focus stops all notes.';

  const mapping = document.createElement('ul');
  mapping.setAttribute('aria-label', 'Keyboard to pitch mapping');

  for (const { key, name } of KEY_PITCHES) {
    const item = document.createElement('li');
    const keyboardKey = document.createElement('kbd');
    keyboardKey.textContent = key === ';' ? ';' : key.toUpperCase();
    item.append(keyboardKey, document.createTextNode(` = ${name}`));
    mapping.append(item);
  }

  root.replaceChildren(heading, usage, mapping);
}
