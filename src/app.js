import { LESSONS } from './lessons.js';
import { comboFromKeyboardEvent, isRecognizedShortcutAttempt } from './hotkeys.js';
import { createTrainer } from './trainer.js';

const trainer = createTrainer(LESSONS);

const els = {
  progressLabel: document.querySelector('#progressLabel'),
  progressDetail: document.querySelector('#progressDetail'),
  progressBar: document.querySelector('#progressBar'),
  lessonBadge: document.querySelector('#lessonBadge'),
  lessonTitle: document.querySelector('#lessonTitle'),
  lessonDescription: document.querySelector('#lessonDescription'),
  lessonExample: document.querySelector('#lessonExample'),
  practicePrompt: document.querySelector('#practicePrompt'),
  practiceArea: document.querySelector('#practiceArea'),
  feedback: document.querySelector('#feedback'),
  resetButton: document.querySelector('#resetButton'),
  shortcutList: document.querySelector('#shortcutList')
};

function setFeedback(message, tone = '') {
  els.feedback.textContent = message;
  els.feedback.className = ['feedback', tone].filter(Boolean).join(' ');
}

function renderShortcutList(currentIndex) {
  els.shortcutList.innerHTML = LESSONS.map((lesson, index) => {
    const marker = index < currentIndex ? '완료' : index === currentIndex ? '연습 중' : '예정';
    return `<li><strong>${lesson.combo}</strong> · ${lesson.title} <span>(${marker})</span></li>`;
  }).join('');
}

function render() {
  const state = trainer.getState();
  const completedCount = Math.min(state.currentIndex, state.total);
  const displayStep = state.complete ? state.total : state.currentIndex + 1;
  const progressPercent = state.total === 0 ? 100 : (completedCount / state.total) * 100;

  els.progressLabel.textContent = state.complete ? '완료!' : `${displayStep} / ${state.total} 단계`;
  els.progressDetail.textContent = state.complete
    ? '모든 마일스톤을 통과했습니다.'
    : `현재 목표: ${state.lesson.combo} (${state.lesson.title})`;
  els.progressBar.style.width = `${progressPercent}%`;

  if (state.complete) {
    els.lessonBadge.textContent = '완료';
    els.lessonTitle.textContent = '축하합니다!';
    els.lessonDescription.textContent = 'Windows 기본 단축키 6개를 모두 연습했습니다.';
    els.lessonExample.textContent = '필요할 때 다시 연습하면 손에 더 빠르게 익습니다.';
    els.practicePrompt.textContent = '다시 시작하려면 아래 버튼을 누르세요.';
    els.practiceArea.setAttribute('aria-disabled', 'true');
    setFeedback('🎉 완료! 모두 선택, 복사, 붙여넣기, 잘라내기, 실행 취소, 다시 실행을 연습했어요.', 'success');
  } else {
    els.lessonBadge.textContent = state.lesson.combo;
    els.lessonTitle.textContent = state.lesson.title;
    els.lessonDescription.textContent = state.lesson.description;
    els.lessonExample.textContent = state.lesson.example;
    els.practicePrompt.textContent = state.lesson.prompt;
    els.practiceArea.removeAttribute('aria-disabled');
    if (!els.feedback.textContent || els.feedback.classList.contains('success')) {
      setFeedback(`${state.lesson.hint} 연습 영역에 포커스를 둔 상태에서 입력하세요.`);
    }
  }

  renderShortcutList(completedCount);
}

function handlePracticeKeydown(event) {
  if (event.currentTarget !== els.practiceArea) return;

  const shouldCapture = isRecognizedShortcutAttempt(event);
  if (shouldCapture) event.preventDefault();

  const state = trainer.getState();
  if (state.complete || !state.lesson) return;

  const combo = comboFromKeyboardEvent(event);
  const result = trainer.submitCombo(combo);

  if (result.accepted) {
    render();
    if (!result.complete) {
      setFeedback(`좋아요! ${result.lesson.combo} (${result.lesson.title}) 통과. 이제 ${result.state.lesson.combo}를 배워요.`, 'success');
    }
    return;
  }

  setFeedback(`아직 아니에요. 지금 필요한 단축키는 ${state.lesson.combo}입니다. ${state.lesson.hint}`, 'error');
}

function resetPractice() {
  trainer.reset();
  setFeedback('처음 단계로 돌아왔습니다. 연습 영역을 클릭하고 Ctrl+A를 눌러 시작하세요.');
  els.practiceArea.focus();
  render();
}

els.practiceArea.addEventListener('keydown', handlePracticeKeydown);
els.practiceArea.addEventListener('click', () => els.practiceArea.focus());
els.resetButton.addEventListener('click', resetPractice);

render();

export { trainer, handlePracticeKeydown, resetPractice, render };
