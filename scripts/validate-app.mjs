import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const required = [
  'index.html', 'manifest.webmanifest', 'service-worker.js', 'privacy.html',
  'delete-account.html', 'owner-dashboard.html', 'icon.svg', 'study-content.json', 'study-library.json',
  'api/study.js', 'api/public-config.js', 'api/delete-account.js', 'api/owner-analytics.js',
  'supabase/migrations/001_medstudy_student_sync.sql', 'supabase/migrations/002_medstudy_ai_usage.sql', 'supabase/migrations/003_medstudy_pdf_cloud_sync.sql'
];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) throw new Error('Missing required MedStudy file: ' + file);
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
let checkedScripts = 0;
for (const match of scriptTags) {
  const attrs = match[1] || '';
  if (/\bsrc\s*=/.test(attrs) || /type\s*=\s*["']module["']/i.test(attrs)) continue;
  const source = match[2] || '';
  if (!source.trim()) continue;
  new vm.Script(source, { filename: 'index-inline-' + (++checkedScripts) + '.js' });
}
if (!checkedScripts) throw new Error('No inline app scripts were checked.');
for (const file of ['api/study.js', 'api/public-config.js', 'api/delete-account.js', 'api/owner-analytics.js', 'service-worker.js']) {
  new vm.Script(fs.readFileSync(path.join(root, file), 'utf8'), { filename: file });
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
if (manifest.name !== 'MedStudy' || !Array.isArray(manifest.icons) || !manifest.icons.length) {
  throw new Error('PWA manifest is incomplete.');
}
for (const page of ['delete-account.html', 'owner-dashboard.html']) {
  const pageHtml = fs.readFileSync(path.join(root, page), 'utf8');
  for (const match of pageHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(match[1] || '')) continue;
    if ((match[2] || '').trim()) new vm.Script(match[2], { filename: page + '.inline.js' });
  }
}

const worker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
if (!worker.includes('delete-account.html') || !worker.includes("url.pathname.startsWith('/api/')")) {
  throw new Error('Offline shell must cache the deletion page and bypass dynamic API responses.');
}
if (/SUPABASE_SERVICE_ROLE_KEY|OPENAI_API_KEY/.test(html)) {
  throw new Error('A private server key name must not be included in browser HTML.');
}

const questionFiles = fs.readdirSync(root).filter(name => /^question-bank.*\.json$/.test(name));
let questionCount = 0;
function countQuestions(value) {
  if (Array.isArray(value)) {
    if (value.every(item => item && typeof item === 'object' && typeof item.question === 'string')) return value.length;
    return value.reduce((sum, item) => sum + countQuestions(item), 0);
  }
  if (value && typeof value === 'object') {
    if (Array.isArray(value.questions)) return value.questions.length;
    return Object.values(value).reduce((sum, item) => sum + countQuestions(item), 0);
  }
  return 0;
}
for (const name of questionFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  questionCount += countQuestions(data);
}
if (questionCount < 4985) throw new Error('Question bank archive check failed: expected at least 4,985 retained records after duplicate removal, found ' + questionCount + '.');

console.log('MedStudy validation passed: ' + checkedScripts + ' inline scripts parsed; ' + questionCount + ' retained CBT records counted (expansion files remain quarantined at runtime); required app, PWA, account and API files found.');
