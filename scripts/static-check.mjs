import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const required = ['id="practiceArea"', 'id="progressLabel"', 'id="feedback"', 'Windows 단축키', '마일스톤 연습'];
const missing = required.filter((needle) => !html.includes(needle));
if (missing.length) {
  console.error(`Missing static markers: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('static-check: ok');
