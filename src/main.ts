import { bindKeyboardInstrument } from './app';
import { renderInstrumentPage } from './page';

const app = document.querySelector<HTMLElement>('#app');

if (app) {
  renderInstrumentPage(app);
}

bindKeyboardInstrument(window);
