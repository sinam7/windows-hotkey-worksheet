import { LESSONS } from './lessons.js';
import { processPracticeKeydown } from './practice-controller.js';
import { createTrainer } from './trainer.js';

export function queryElements(root = document) {
  return {
    progressLabel: root.querySelector('#progressLabel'),
    progressDetail: root.querySelector('#progressDetail'),
    progressBar: root.querySelector('#progressBar'),
    lessonBadge: root.querySelector('#lessonBadge'),
    lessonTitle: root.querySelector('#lessonTitle'),
    lessonDescription: root.querySelector('#lessonDescription'),
    lessonExample: root.querySelector('#lessonExample'),
    practicePrompt: root.querySelector('#practicePrompt'),
    practiceArea: root.querySelector('#practiceArea'),
    feedback: root.querySelector('#feedback'),
    resetButton: root.querySelector('#resetButton'),
    shortcutList: root.querySelector('#shortcutList')
  };
}

export function createApp(els, lessons = LESSONS) {
  const trainer = createTrainer(lessons);

  function setFeedback(message, tone = '') {
    els.feedback.textContent = message;
    els.feedback.className = ['feedback', tone].filter(Boolean).join(' ');
  }

  function renderShortcutList(currentIndex) {
    const doc = els.shortcutList.ownerDocument;
    const items = lessons.map((lesson, index) => {
      const marker = index < currentIndex ? '완료' : index === currentIndex ? '연습 중' : '예정';
      const item = doc.createElement('li');
      const combo = doc.createElement('strong');
      combo.textContent = lesson.combo;
      item.appendChild(combo);
      item.appendChild(doc.createTextNode(` · ${lesson.title} (${marker})`));
      return item;
    });
    els.shortcutList.replaceChildren(...items);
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
    const stateBefore = trainer.getState();
    const { ignored, result } = processPracticeKeydown(event, trainer, els.practiceArea);
    if (ignored || !result || stateBefore.complete || !stateBefore.lesson) return;

    if (result.accepted) {
      render();
      if (!result.complete) {
        setFeedback(`좋아요! ${result.lesson.combo} (${result.lesson.title}) 통과. 이제 ${result.state.lesson.combo}를 배워요.`, 'success');
      }
      return;
    }

    setFeedback(`아직 아니에요. 지금 필요한 단축키는 ${stateBefore.lesson.combo}입니다. ${stateBefore.lesson.hint}`, 'error');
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

  return { trainer, render, handlePracticeKeydown, resetPractice };
}

if (typeof document !== 'undefined') {
  createApp(queryElements(document), LESSONS);
}
