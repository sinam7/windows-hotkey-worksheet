const KEY_ALIASES = new Map([
  [' ', 'Space'],
  ['Spacebar', 'Space'],
  ['Esc', 'Escape'],
  ['Del', 'Delete'],
  ['Left', 'ArrowLeft'],
  ['Right', 'ArrowRight'],
  ['Up', 'ArrowUp'],
  ['Down', 'ArrowDown']
]);

const MODIFIER_ALIASES = new Map([
  ['ctrl', 'Ctrl'],
  ['control', 'Ctrl'],
  ['win', 'Win'],
  ['windows', 'Win'],
  ['meta', 'Win'],
  ['cmd', 'Win'],
  ['command', 'Win'],
  ['alt', 'Alt'],
  ['option', 'Alt'],
  ['shift', 'Shift']
]);

const MODIFIER_KEYS = new Set(['Control', 'Ctrl', 'Meta', 'Win', 'Alt', 'Shift']);
const TEXT_NAVIGATION_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Backspace', 'Delete']);

export function normalizeKeyName(key) {
  const raw = String(key ?? '').trim();
  if (!raw) return '';
  const aliased = KEY_ALIASES.get(raw) ?? KEY_ALIASES.get(raw[0]?.toUpperCase() + raw.slice(1)) ?? raw;
  if (/^arrow(left|right|up|down)$/i.test(aliased)) {
    return `Arrow${aliased.slice(5, 6).toUpperCase()}${aliased.slice(6).toLowerCase()}`;
  }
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
    modifiers.has('Win') ? 'Win' : null,
    modifiers.has('Alt') ? 'Alt' : null,
    modifiers.has('Shift') ? 'Shift' : null,
    key || null
  ].filter(Boolean).join('+');
}

export function comboFromKeyboardEvent(event) {
  const modifiers = [
    event?.ctrlKey ? 'Ctrl' : null,
    event?.metaKey ? 'Win' : null,
    event?.altKey ? 'Alt' : null,
    event?.shiftKey ? 'Shift' : null
  ].filter(Boolean);
  const key = normalizeKeyName(event?.key);
  return [...modifiers, key && !MODIFIER_KEYS.has(key) ? key : null].filter(Boolean).join('+');
}

export function isRecognizedShortcutAttempt(event) {
  const key = normalizeKeyName(event?.key);
  const hasModifier = Boolean(event?.ctrlKey || event?.metaKey || event?.altKey || event?.shiftKey);
  const isLetterShortcut = /^[A-Z]$/.test(key) && Boolean(event?.ctrlKey || event?.metaKey);
  const isWinShortcut = Boolean(event?.metaKey && key && !MODIFIER_KEYS.has(key));
  const isTextNavigationShortcut = TEXT_NAVIGATION_KEYS.has(key) && hasModifier;
  return Boolean(isLetterShortcut || isWinShortcut || isTextNavigationShortcut);
}

export function isExpectedCombo(actualCombo, expectedCombo) {
  return normalizeCombo(actualCombo) === normalizeCombo(expectedCombo);
}
