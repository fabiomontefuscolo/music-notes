import { describe, expect, it } from 'vitest';
import { renderInstrumentPage } from './page';
import { KEY_PITCHES } from './pitch';

describe('instrument page', () => {
  it('renders usage instructions and every shared key mapping', () => {
    const root = document.createElement('main');

    renderInstrumentPage(root);

    expect(root.querySelector('h1')?.textContent).toBe('Keyboard Instrument');
    expect(root.textContent).toContain('Hold a mapped key to play its note; release it to stop.');
    expect(Array.from(root.querySelectorAll('li'), (item) => item.textContent)).toEqual(
      KEY_PITCHES.map(
        ({ key, name }) => `${key === ';' ? ';' : key.toUpperCase()} = ${name}`,
      ),
    );
    expect(root.querySelector('svg, canvas, [data-note-history]')).toBeNull();
  });
});
