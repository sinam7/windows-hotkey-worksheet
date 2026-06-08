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

test('completion occurs after the final Ctrl+Y lesson', () => {
  const trainer = createTrainer(LESSONS);
  for (const combo of ['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+Y']) {
    assert.equal(trainer.submitCombo(combo).accepted, true);
  }
  assert.equal(trainer.getState().complete, true);
  assert.equal(trainer.getState().lesson, null);
});

test('reset returns to the first lesson', () => {
  const trainer = createTrainer(LESSONS);
  trainer.submitCombo('Ctrl+A');
  const state = trainer.reset();
  assert.equal(state.currentIndex, 0);
  assert.equal(state.lesson.combo, 'Ctrl+A');
  assert.equal(state.complete, false);
});
