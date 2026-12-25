import { WebAudioNotePlayer } from './audio';
import { InstrumentController } from './instrument';

export function bindKeyboardInstrument(
  target: Window,
  contextFactory: () => AudioContext = () => new AudioContext(),
): () => void {
  const controller = new InstrumentController(new WebAudioNotePlayer(contextFactory));

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    controller.keyDown(event.key);
  };
  const onKeyUp = (event: KeyboardEvent) => controller.keyUp(event.key);
  const onBlur = () => controller.releaseActiveNote();

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  return () => {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('blur', onBlur);
  };
}
