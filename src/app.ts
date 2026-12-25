import { WebAudioNotePlayer } from './audio';
import { InstrumentController } from './instrument';
import type { InstrumentPageView } from './page';

export function bindKeyboardInstrument(
  target: Window,
  contextFactory: () => AudioContext = () => new AudioContext(),
  view?: InstrumentPageView,
): () => void {
  const controller = new InstrumentController(new WebAudioNotePlayer(contextFactory));
  const unsubscribe = view ? controller.subscribe(view.update) : undefined;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    controller.keyDown(event.key);
  };
  const onKeyUp = (event: KeyboardEvent) => controller.keyUp(event.key);
  const onBlur = () => controller.releaseAllNotes();

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  return () => {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('blur', onBlur);
    unsubscribe?.();
    view?.destroy();
  };
}
