import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/lessons.js';
import { comboFromKeyboardEvent, isExpectedCombo, isRecognizedShortcutAttempt, normalizeCombo } from '../src/hotkeys.js';

test('curriculum includes the required Windows shortcuts in order', () => {
  assert.deepEqual(LESSONS.map((lesson) => lesson.combo), ['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+Y']);
  assert.ok(LESSONS.every((lesson) => /[가-힣]/.test(`${lesson.title} ${lesson.description} ${lesson.prompt}`)));
});

test('keyboard events normalize to exact combo strings including extra modifiers', () => {
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, key: 'a' }), 'Ctrl+A');
  assert.equal(comboFromKeyboardEvent({ metaKey: true, key: 'c' }), 'Ctrl+C');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, shiftKey: true, key: 'a' }), 'Ctrl+Shift+A');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, altKey: true, key: 'a' }), 'Ctrl+Alt+A');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: false, key: 'z' }), 'Z');
});

test('combo comparison is exact for extra modifiers', () => {
  assert.equal(normalizeCombo('shift + control + a'), 'Ctrl+Shift+A');
  assert.equal(isExpectedCombo('control + y', 'Ctrl+Y'), true);
  assert.equal(isExpectedCombo('Ctrl+Z', 'Ctrl+Y'), false);
  assert.equal(isExpectedCombo('Ctrl+Shift+A', 'Ctrl+A'), false);
  assert.equal(isExpectedCombo('Ctrl+Alt+A', 'Ctrl+A'), false);
});

test('recognized shortcut attempts are ctrl/meta letter combos even when incorrect', () => {
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: true, key: 'b' }), true);
  assert.equal(isRecognizedShortcutAttempt({ metaKey: true, shiftKey: true, key: 'a' }), true);
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: false, key: 'v' }), false);
});
