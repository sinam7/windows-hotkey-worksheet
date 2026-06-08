import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/lessons.js';
import { comboFromKeyboardEvent, isExpectedCombo, isRecognizedShortcutAttempt, normalizeCombo } from '../src/hotkeys.js';

test('curriculum includes editing and Windows-key shortcuts in order', () => {
  const combos = LESSONS.map((lesson) => lesson.combo);
  assert.deepEqual(combos.slice(0, 6), ['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+Y']);
  for (const combo of ['Ctrl+S', 'Ctrl+F', 'Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Ctrl+ArrowLeft', 'Ctrl+Shift+ArrowRight', 'Ctrl+Backspace', 'Win+V', 'Win+.', 'Win+Shift+S', 'Win+L']) {
    assert.ok(combos.includes(combo), `${combo} should be in curriculum`);
  }
  assert.ok(LESSONS.every((lesson) => /[가-힣]/.test(`${lesson.title} ${lesson.description} ${lesson.prompt}`)));
});

test('keyboard events normalize to exact combo strings including Win and arrows', () => {
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, key: 'a' }), 'Ctrl+A');
  assert.equal(comboFromKeyboardEvent({ metaKey: true, key: 'v' }), 'Win+V');
  assert.equal(comboFromKeyboardEvent({ metaKey: true, shiftKey: true, key: 's' }), 'Win+Shift+S');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: true, shiftKey: true, key: 'ArrowRight' }), 'Ctrl+Shift+ArrowRight');
  assert.equal(comboFromKeyboardEvent({ shiftKey: true, key: 'arrowleft' }), 'Shift+ArrowLeft');
  assert.equal(comboFromKeyboardEvent({ ctrlKey: false, key: 'z' }), 'Z');
});

test('combo comparison is exact for extra modifiers and Windows key', () => {
  assert.equal(normalizeCombo('shift + control + arrowright'), 'Ctrl+Shift+ArrowRight');
  assert.equal(normalizeCombo('windows + v'), 'Win+V');
  assert.equal(isExpectedCombo('control + y', 'Ctrl+Y'), true);
  assert.equal(isExpectedCombo('Win+V', 'Ctrl+V'), false);
  assert.equal(isExpectedCombo('Ctrl+Shift+A', 'Ctrl+A'), false);
  assert.equal(isExpectedCombo('Ctrl+Alt+A', 'Ctrl+A'), false);
});

test('recognized shortcut attempts include edit navigation and Windows-key combos', () => {
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: true, key: 'b' }), true);
  assert.equal(isRecognizedShortcutAttempt({ metaKey: true, shiftKey: true, key: 's' }), true);
  assert.equal(isRecognizedShortcutAttempt({ shiftKey: true, key: 'ArrowRight' }), true);
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: true, key: 'Backspace' }), true);
  assert.equal(isRecognizedShortcutAttempt({ ctrlKey: false, key: 'v' }), false);
});
