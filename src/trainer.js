import { isExpectedCombo } from './hotkeys.js';

export function createTrainer(lessons) {
  if (!Array.isArray(lessons)) {
    throw new TypeError('createTrainer requires a lesson array');
  }

  let currentIndex = 0;

  function getState() {
    const complete = currentIndex >= lessons.length;
    return {
      currentIndex,
      total: lessons.length,
      complete,
      lesson: complete ? null : lessons[currentIndex],
      progressRatio: lessons.length === 0 ? 1 : Math.min(currentIndex / lessons.length, 1)
    };
  }

  function advanceFrom(state, accepted) {
    if (accepted) currentIndex += 1;
    const nextState = getState();
    return {
      accepted,
      complete: nextState.complete,
      expected: state.lesson?.combo ?? null,
      lesson: state.lesson,
      state: nextState
    };
  }

  function submitCombo(combo) {
    const state = getState();
    if (state.complete || !state.lesson) {
      return { accepted: false, complete: true, expected: null, state };
    }

    return advanceFrom(state, isExpectedCombo(combo, state.lesson.combo));
  }

  function confirmCurrentLesson() {
    const state = getState();
    if (state.complete || !state.lesson) {
      return { accepted: false, complete: true, expected: null, state };
    }
    return advanceFrom(state, state.lesson.captureMode === 'system-confirm');
  }

  function reset() {
    currentIndex = 0;
    return getState();
  }

  return { getState, submitCombo, confirmCurrentLesson, reset };
}
