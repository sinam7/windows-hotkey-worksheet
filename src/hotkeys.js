const KEY_ALIASES = new Map([
  [' ', 'Space'],
  ['Spacebar', 'Space'],
  ['Esc', 'Escape'],
  ['Del', 'Delete']
]);

const MODIFIER_ALIASES = new Map([
  ['ctrl', 'Ctrl'],
  ['control', 'Ctrl'],
  ['cmd', 'Ctrl'],
  ['command', 'Ctrl'],
  ['meta', 'Ctrl'],
  ['alt', 'Alt'],
  ['option', 'Alt'],
  ['shift', 'Shift']
]);

const MODIFIER_KEYS = new Set(['Control', 'Ctrl', 'Meta', 'Alt', 'Shift']);

export function normalizeKeyName(key) {
  const raw = String(key ?? '').trim();
  if (!raw) return '';
  const aliased = KEY_ALIASES.get(raw) ?? raw;
  if (aliased.length === 1) return aliased.toUpperCase();
  return aliased[0].toUpperCase() + aliased.slice(1);
}

export function normalizeCombo(combo) {
  const parts = String(combo ?? '')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);

  const modifiers = new Set();
  let key = '';

  for (const part of parts) {
    const modifier = MODIFIER_ALIASES.get(part.toLowerCase());
    if (modifier) {
      modifiers.add(modifier);
      continue;
    }
    key = normalizeKeyName(part);
  }

  return [
    modifiers.has('Ctrl') ? 'Ctrl' : null,
    modifiers.has('Alt') ? 'Alt' : null,
    modifiers.has('Shift') ? 'Shift' : null,
    key || null
  ].filter(Boolean).join('+');
}

export function comboFromKeyboardEvent(event) {
  const modifiers = [
    event?.ctrlKey || event?.metaKey ? 'Ctrl' : null,
    event?.altKey ? 'Alt' : null,
    event?.shiftKey ? 'Shift' : null
  ].filter(Boolean);
  const key = normalizeKeyName(event?.key);
  return [...modifiers, key && !MODIFIER_KEYS.has(key) ? key : null].filter(Boolean).join('+');
}

export function isRecognizedShortcutAttempt(event) {
  const key = normalizeKeyName(event?.key);
  return Boolean((event?.ctrlKey || event?.metaKey) && /^[A-Z]$/.test(key));
}

export function isExpectedCombo(actualCombo, expectedCombo) {
  return normalizeCombo(actualCombo) === normalizeCombo(expectedCombo);
}
