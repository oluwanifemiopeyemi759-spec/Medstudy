import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'www');
const excluded = new Set([
  '.git', '.github', '.vercel', 'node_modules', 'android', 'ios', 'www',
  'scripts', 'api', 'supabase', 'README.md', 'package.json',
  'package-lock.json', 'capacitor.config.ts', 'capacitor.config.json', '.gitignore'
]);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (excluded.has(entry.name) || entry.name.startsWith('.env')) continue;
  const source = path.join(root, entry.name);
  const destination = path.join(output, entry.name);
  fs.cpSync(source, destination, { recursive: true, dereference: true });
}

if (!fs.existsSync(path.join(output, 'index.html'))) {
  throw new Error('MedStudy web bundle is missing index.html.');
}
console.log('Copied MedStudy static app files into www/.');
