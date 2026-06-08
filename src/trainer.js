import { LESSONS, isCompleteIndex } from './lessons.js';
import { isExpectedCombo } from './hotkeys.js';

export function createTrainer(lessons = LESSONS) {
  let currentIndex = 0;

  function getState() {
    const complete = isCompleteIndexForLessons(currentIndex, lessons);
    return {
      currentIndex,
      total: lessons.length,
      complete,
      lesson: complete ? null : lessons[currentIndex],
      progressRatio: lessons.length === 0 ? 1 : Math.min(currentIndex / lessons.length, 1)
    };
  }

  function submitCombo(combo) {
    const state = getState();
    if (state.complete || !state.lesson) {
      return { accepted: false, complete: true, expected: null, state };
    }

    const accepted = isExpectedCombo(combo, state.lesson.combo);
    if (accepted) currentIndex += 1;

    const nextState = getState();
    return {
      accepted,
      complete: nextState.complete,
      expected: state.lesson.combo,
      lesson: state.lesson,
      state: nextState
    };
  }

  function reset() {
    currentIndex = 0;
    return getState();
  }

  return { getState, submitCombo, reset };
}

function isCompleteIndexForLessons(index, lessons) {
  return lessons === LESSONS ? isCompleteIndex(index) : index >= lessons.length;
}
