import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrainer } from '../src/trainer.js';
import { LESSONS } from '../src/lessons.js';

test('correct shortcut advances exactly one lesson', () => {
  const trainer = createTrainer(LESSONS);
  const result = trainer.submitCombo('Ctrl+A');
  assert.equal(result.accepted, true);
  assert.equal(trainer.getState().currentIndex, 1);
  assert.equal(trainer.getState().lesson.combo, 'Ctrl+C');
});

test('incorrect shortcut does not advance', () => {
  const trainer = createTrainer(LESSONS);
  const result = trainer.submitCombo('Ctrl+C');
  assert.equal(result.accepted, false);
  assert.equal(trainer.getState().currentIndex, 0);
  assert.equal(trainer.getState().lesson.combo, 'Ctrl+A');
});

test('full curriculum completes with key detection and system confirmations', () => {
  const trainer = createTrainer(LESSONS);
  for (const lesson of LESSONS) {
    const result = lesson.captureMode === 'system-confirm'
      ? trainer.confirmCurrentLesson()
      : trainer.submitCombo(lesson.combo);
    assert.equal(result.accepted, true, `${lesson.combo} should pass`);
  }
  assert.equal(trainer.getState().complete, true);
  assert.equal(trainer.getState().lesson, null);
});

test('system confirmation only advances system-confirm lessons', () => {
  const trainer = createTrainer(LESSONS);
  assert.equal(trainer.confirmCurrentLesson().accepted, false);
  while (trainer.getState().lesson.captureMode !== 'system-confirm') {
    trainer.submitCombo(trainer.getState().lesson.combo);
  }
  assert.equal(trainer.getState().lesson.combo, 'Win+V');
  assert.equal(trainer.confirmCurrentLesson().accepted, true);
  assert.equal(trainer.getState().lesson.combo, 'Win+.');
});

test('reset returns to the first lesson', () => {
  const trainer = createTrainer(LESSONS);
  trainer.submitCombo('Ctrl+A');
  const state = trainer.reset();
  assert.equal(state.currentIndex, 0);
  assert.equal(state.lesson.combo, 'Ctrl+A');
  assert.equal(state.complete, false);
});
