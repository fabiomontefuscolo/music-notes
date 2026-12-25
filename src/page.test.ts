import { describe, expect, it } from 'vitest';
import { renderInstrumentPage } from './page';
import { KEY_PITCHES } from './pitch';

describe('instrument page', () => {
  it('renders usage instructions and every shared key mapping', () => {
    const root = document.createElement('main');

    renderInstrumentPage(root);

    expect(root.querySelector('h1')?.textContent).toBe('Keyboard Instrument');
    expect(root.textContent).toContain(
      'Hold one or more mapped keys to play notes together. Release a key to stop only its note; losing focus stops all notes.',
    );
    expect(Array.from(root.querySelectorAll('li'), (item) => item.textContent)).toEqual(
      KEY_PITCHES.map(
        ({ key, name }) => `${key === ';' ? ';' : key.toUpperCase()} = ${name}`,
      ),
    );
    expect(root.querySelector('svg, canvas, [data-note-history]')).toBeNull();
  });
});
