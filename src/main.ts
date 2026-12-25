import './style.css';
import { bindKeyboardInstrument } from './app';
import { renderInstrumentPage } from './page';

const app = document.querySelector<HTMLElement>('#app');
const view = app ? renderInstrumentPage(app) : undefined;

bindKeyboardInstrument(window, undefined, view);
