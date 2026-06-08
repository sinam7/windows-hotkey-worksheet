import { readFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const html = await readFile(new URL('./index.html', root), 'utf8');
const app = await readFile(new URL('./src/app.js', root), 'utf8');
const trainer = await readFile(new URL('./src/trainer.js', root), 'utf8');

const requiredHtml = [
  'id="practiceArea"',
  'id="progressLabel"',
  'id="feedback"',
  'id="systemConfirmButton"',
  'id="systemNote"',
  'Windows 단축키',
  '마일스톤 연습'
];
const missingHtml = requiredHtml.filter((needle) => !html.includes(needle));
if (missingHtml.length) {
  console.error(`Missing static markers: ${missingHtml.join(', ')}`);
  process.exit(1);
}

const structuralFailures = [];
if (trainer.includes("./lessons.js") || trainer.includes("from './lessons")) {
  structuralFailures.push('trainer imports default lesson module');
}
if (!app.includes('export function createApp')) {
  structuralFailures.push('app does not export createApp');
}
if (!app.includes("typeof document !== 'undefined'")) {
  structuralFailures.push('browser bootstrap is not document-guarded');
}
if (app.includes('.innerHTML')) {
  structuralFailures.push('app uses innerHTML for lesson rendering');
}
if (!app.includes('confirmSystemLesson')) {
  structuralFailures.push('app does not expose system-confirm flow');
}
if (structuralFailures.length) {
  console.error(`Structural check failed: ${structuralFailures.join('; ')}`);
  process.exit(1);
}

console.log('static-check: ok');
