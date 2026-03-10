const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'knowledge');
const indexPath = path.join(root, 'index.json');
const allowedTypes = new Set(['intent', 'sop', 'reply', 'policy', 'case', 'faq']);

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

if (!fs.existsSync(indexPath)) {
  fail('knowledge/index.json 不存在');
  process.exit(process.exitCode || 1);
}

const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const entries = Array.isArray(parsed.entries) ? parsed.entries : [];
const seenIds = new Set();
const seenPaths = new Set();

for (const entry of entries) {
  if (!entry.id) fail(`缺少 id: ${JSON.stringify(entry)}`);
  if (seenIds.has(entry.id)) fail(`重复 id: ${entry.id}`);
  seenIds.add(entry.id);

  if (!entry.path) fail(`缺少 path: ${entry.id}`);
  if (seenPaths.has(entry.path)) fail(`重复 path: ${entry.path}`);
  seenPaths.add(entry.path);

  if (!allowedTypes.has(entry.type)) fail(`非法 type: ${entry.type} (${entry.path})`);
  if (!fs.existsSync(path.join(root, entry.path))) fail(`索引文件不存在: ${entry.path}`);
  if (!Array.isArray(entry.sections)) fail(`sections 必须为数组: ${entry.path}`);
  if (!Array.isArray(entry.statusHints)) fail(`statusHints 必须为数组: ${entry.path}`);
  if (!Array.isArray(entry.relatedDocs)) fail(`relatedDocs 必须为数组: ${entry.path}`);
  if (!['low', 'medium', 'high'].includes(entry.riskLevel)) fail(`riskLevel 非法: ${entry.path}`);
}

const mdFiles = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (item.isFile() && item.name.endsWith('.md') && item.name !== 'README.md') mdFiles.push(path.relative(root, full).replace(/\\/g, '/'));
  }
}
walk(root);

for (const file of mdFiles) {
  if (!seenPaths.has(file)) fail(`Markdown 文件未被索引: ${file}`);
}

console.log(`knowledge index ok: ${entries.length} entries`);
