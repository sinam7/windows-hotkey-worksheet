const KEY_ALIASES = new Map([
  [' ', 'Space'],
  ['Spacebar', 'Space'],
  ['Esc', 'Escape'],
  ['Del', 'Delete']
]);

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
  const hasCtrlLike = parts.some((part) => ['ctrl', 'control', 'cmd', 'command', 'meta'].includes(part.toLowerCase()));
  const key = parts.find((part) => !['ctrl', 'control', 'cmd', 'command', 'meta', 'shift', 'alt', 'option'].includes(part.toLowerCase()));
  return [hasCtrlLike ? 'Ctrl' : null, key ? normalizeKeyName(key) : null].filter(Boolean).join('+');
}

export function comboFromKeyboardEvent(event) {
  const hasCtrlLike = Boolean(event?.ctrlKey || event?.metaKey);
  const key = normalizeKeyName(event?.key);
  return [hasCtrlLike ? 'Ctrl' : null, key].filter(Boolean).join('+');
}

export function isRecognizedShortcutAttempt(event) {
  const key = normalizeKeyName(event?.key);
  return Boolean((event?.ctrlKey || event?.metaKey) && /^[A-Z]$/.test(key));
}

export function isExpectedCombo(actualCombo, expectedCombo) {
  return normalizeCombo(actualCombo) === normalizeCombo(expectedCombo);
}
