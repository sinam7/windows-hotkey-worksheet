import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/lessons.js';
import { comboFromKeyboardEvent, isExpectedCombo, isRecognizedShortcutAttempt, normalizeCombo } from '../src/hotkeys.js';

test('curriculum includes the required Windows shortcuts in order', () => {
  assert.deepEqual(LESSONS.map((lesson) => lesson.combo), ['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+Y']);
  assert.ok(LESSONS.every((lesson) => /[가-힣]/.test(`${lesson.title} ${lesson.description} ${lesson.prompt}`)));
});

test('keyboard events normalize to stable combo strings', () => {
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, key: 'a' }), 'Ctrl+A');
  assert.equal(comboFromKeyboardEvent({ metaKey: true, key: 'c' }), 'Ctrl+C');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: false, key: 'z' }), 'Z');
});

test('combo comparison is resilient to case and ctrl-like labels', () => {
  assert.equal(normalizeCombo('control + c'), 'Ctrl+C');
  assert.equal(isExpectedCombo('control + y', 'Ctrl+Y'), true);
  assert.equal(isExpectedCombo('Ctrl+Z', 'Ctrl+Y'), false);
});

test('recognized shortcut attempts are ctrl/meta letter combos', () => {
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: true, key: 'b' }), true);
  assert.equal(isRecognizedShortcutAttempt({ metaKey: true, key: 'v' }), true);
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: false, key: 'v' }), false);
});
