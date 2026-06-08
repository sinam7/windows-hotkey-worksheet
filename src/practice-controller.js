import { comboFromKeyboardEvent, isRecognizedShortcutAttempt } from './hotkeys.js';

export function processPracticeKeydown(event, trainer, practiceArea) {
  if (event?.currentTarget !== practiceArea) {
    return { ignored: true, captured: false, result: null, combo: '' };
  }

  const captured = isRecognizedShortcutAttempt(event);
  if (captured) event.preventDefault?.();

  const state = trainer.getState();
  if (state.complete || !state.lesson) {
    return { ignored: false, captured, result: null, combo: '' };
  }

  const combo = comboFromKeyboardEvent(event);
  const result = trainer.submitCombo(combo);
  return { ignored: false, captured, result, combo };
}
