import { readFileSync } from 'node:fs';

const floors = { 'cross-spawn': [7, 1, 1], ws: [8, 23, 0], dompurify: [3, 5, 0] };
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
if (!lock.packages || ![2, 3].includes(lock.lockfileVersion)) {
  throw new Error('Unsupported package-lock format; update the audit floor check');
}
let failures = 0;
for (const [path, entry] of Object.entries(lock.packages)) {
  const name = Object.hasOwn(floors, entry.name) ? entry.name : path.split('node_modules/').at(-1);
  if (!Object.hasOwn(floors, name)) continue;
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([^+]+))?(?:\+.*)?$/.exec(entry.version || '');
  if (!match) throw new Error(`Invalid version for ${path}: ${entry.version}`);
  const version = match.slice(1, 4).map(Number);
  const floor = floors[name];
  const difference = version.findIndex((part, i) => part !== floor[i]);
  if ((difference < 0 && match[4]) || (difference >= 0 && version[difference] < floor[difference])) {
    console.error(`${path}: ${entry.version} is below ${floor.join('.')}`);
    failures++;
  }
}
if (failures) process.exitCode = 1;
else console.log('Audit dependency floors satisfied.');
