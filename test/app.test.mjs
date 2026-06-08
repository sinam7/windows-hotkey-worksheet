import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { LESSONS } from '../src/lessons.js';

class FakeElement {
  constructor(tag = 'div', ownerDocument = null) {
    this.tag = tag;
    this.ownerDocument = ownerDocument;
    this.textContent = '';
    this.className = '';
    this.style = {};
    this.attributes = new Map();
    this.children = [];
    this.listeners = new Map();
    this.focused = false;
    this.classList = {
      contains: (name) => this.className.split(/\s+/).includes(name)
    };
  }

  appendChild(child) { this.children.push(child); return child; }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  focus() { this.focused = true; }
  dispatch(type, event) { this.listeners.get(type)?.(event); }
}

class FakeDocument {
  createElement(tag) { return new FakeElement(tag, this); }
  createTextNode(text) { return { tag: '#text', textContent: text }; }
}

function makeElements() {
  const doc = new FakeDocument();
  const element = (tag = 'div') => new FakeElement(tag, doc);
  return {
    progressLabel: element(),
    progressDetail: element(),
    progressBar: element(),
    lessonBadge: element(),
    lessonTitle: element(),
    lessonDescription: element(),
    lessonExample: element(),
    practicePrompt: element(),
    practiceArea: element(),
    feedback: element(),
    resetButton: element('button'),
    shortcutList: element('ol')
  };
}

function fakeKey(currentTarget, key, extras = {}) {
  let prevented = false;
  return {
    currentTarget,
    ctrlKey: true,
    key,
    ...extras,
    preventDefault() { prevented = true; },
    get prevented() { return prevented; }
  };
}

test('createApp wires focused keydown, outside ignored keydown, reset, and completion rendering', () => {
  const els = makeElements();
  const app = createApp(els, LESSONS);

  assert.equal(els.lessonBadge.textContent, 'Ctrl+A');

  els.practiceArea.dispatch('keydown', fakeKey(els.practiceArea, 'a'));
  assert.equal(app.trainer.getState().lesson.combo, 'Ctrl+C');
  assert.match(els.feedback.textContent, /좋아요/);

  app.handlePracticeKeydown(fakeKey({ id: 'outside' }, 'c'));
  assert.equal(app.trainer.getState().lesson.combo, 'Ctrl+C');

  els.resetButton.dispatch('click', { currentTarget: els.resetButton });
  assert.equal(app.trainer.getState().lesson.combo, 'Ctrl+A');
  assert.equal(els.practiceArea.focused, true);

  for (const combo of LESSONS) {
    els.practiceArea.dispatch('keydown', fakeKey(els.practiceArea, combo.keyName.toLowerCase()));
  }
  assert.equal(app.trainer.getState().complete, true);
  assert.equal(els.progressLabel.textContent, '완료!');
  assert.match(els.feedback.textContent, /완료/);
});
