import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrainer } from '../src/trainer.js';
import { LESSONS } from '../src/lessons.js';
import { processPracticeKeydown } from '../src/practice-controller.js';

function fakeEvent({ currentTarget, ctrlKey = true, metaKey = false, altKey = false, shiftKey = false, key = 'a' }) {
  let prevented = false;
  return {
    currentTarget,
    ctrlKey,
    metaKey,
    altKey,
    shiftKey,
    key,
    preventDefault() { prevented = true; },
    get prevented() { return prevented; }
  };
}

test('correct focused shortcut prevents default and advances', () => {
  const area = { id: 'practiceArea' };
  const trainer = createTrainer(LESSONS);
  const event = fakeEvent({ currentTarget: area, key: 'a' });
  const output = processPracticeKeydown(event, trainer, area);
  assert.equal(event.prevented, true);
  assert.equal(output.result.accepted, true);
  assert.equal(trainer.getState().currentIndex, 1);
});

test('incorrect recognized shortcut prevents default and does not advance', () => {
  const area = { id: 'practiceArea' };
  const trainer = createTrainer(LESSONS);
  const event = fakeEvent({ currentTarget: area, key: 'b' });
  const output = processPracticeKeydown(event, trainer, area);
  assert.equal(event.prevented, true);
  assert.equal(output.result.accepted, false);
  assert.equal(trainer.getState().currentIndex, 0);
});

test('extra-modifier shortcuts prevent default but do not pass the milestone', () => {
  for (const eventInit of [
    { ctrlKey: true, shiftKey: true, key: 'a' },
    { ctrlKey: true, altKey: true, key: 'a' },
    { metaKey: true, shiftKey: true, key: 'a' }
  ]) {
    const area = { id: 'practiceArea' };
    const trainer = createTrainer(LESSONS);
    const event = fakeEvent({ currentTarget: area, ctrlKey: false, ...eventInit });
    const output = processPracticeKeydown(event, trainer, area);
    assert.equal(event.prevented, true);
    assert.equal(output.result.accepted, false);
    assert.equal(trainer.getState().currentIndex, 0);
  }
});

test('text navigation shortcuts can be captured and matched', () => {
  const area = { id: 'practiceArea' };
  const trainer = createTrainer([{ combo: 'Shift+ArrowRight', captureMode: 'detect' }]);
  const event = fakeEvent({ currentTarget: area, ctrlKey: false, shiftKey: true, key: 'ArrowRight' });
  const output = processPracticeKeydown(event, trainer, area);
  assert.equal(event.prevented, true);
  assert.equal(output.result.accepted, true);
  assert.equal(trainer.getState().complete, true);
});

test('Windows-key shortcuts can be captured when the browser receives them', () => {
  const area = { id: 'practiceArea' };
  const trainer = createTrainer([{ combo: 'Win+V', captureMode: 'system-confirm' }]);
  const event = fakeEvent({ currentTarget: area, ctrlKey: false, metaKey: true, key: 'v' });
  const output = processPracticeKeydown(event, trainer, area);
  assert.equal(event.prevented, true);
  assert.equal(output.result.accepted, true);
  assert.equal(trainer.getState().complete, true);
});

test('shortcut outside focused practice area is ignored', () => {
  const area = { id: 'practiceArea' };
  const outside = { id: 'outside' };
  const trainer = createTrainer(LESSONS);
  const event = fakeEvent({ currentTarget: outside, key: 'a' });
  const output = processPracticeKeydown(event, trainer, area);
  assert.equal(event.prevented, false);
  assert.equal(output.ignored, true);
  assert.equal(trainer.getState().currentIndex, 0);
});
