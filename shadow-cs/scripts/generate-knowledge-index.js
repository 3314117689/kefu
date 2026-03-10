const fs = require('fs');
const path = require('path');

const knowledgeRoot = path.join(__dirname, '..', 'knowledge');
const indexPath = path.join(knowledgeRoot, 'index.json');

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

function rel(fullPath) {
  return path.relative(knowledgeRoot, fullPath).replace(/\\/g, '/');
}

function getType(relPath) {
  const folder = relPath.split('/')[0];
  return folder.endsWith('s') ? folder.slice(0, -1) : folder;
}

function titleFromPath(relPath) {
  return path.basename(relPath, '.md');
}

function idFromPath(type, relPath) {
  return `${type}-${relPath.replace(/\.md$/, '').replace(/[\\/]/g, '-').replace(/[^a-zA-Z0-9-]/g, '').toLowerCase()}`;
}

function extractHeadings(content) {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^##\s+/.test(line) || /^###\s+/.test(line))
    .map((line) => line.replace(/^###?\s+/, ''));
}

function inferRiskLevel(relPath, content) {
  const text = `${relPath}\n${content}`;
  if (/risk|deadline|urgent|handoff|compliance|forbidden|reject|revision/i.test(text)) return 'high';
  if (/material|pricing|policy|workflow|faq/i.test(text)) return 'medium';
  return 'low';
}

function inferStatusHints(relPath, content) {
  const text = `${relPath}\n${content}`;
  const hints = [];
  if (/waiting-material|material/i.test(text)) hints.push('待客户补材料');
  if (/handoff|人工接管/i.test(text)) hints.push('人工接管中');
  if (/人工已回复/i.test(text)) hints.push('人工已回复');
  if (/resolved|完成|本轮已完成/i.test(text) && relPath.startsWith('replies/')) hints.push('本轮已完成');
  return [...new Set(hints)];
}

function inferRelatedDocs(currentRel, allRels) {
  const base = titleFromPath(currentRel);
  const tokens = base.split('-').filter(Boolean);
  return allRels
    .filter((item) => item !== currentRel && tokens.some((token) => item.includes(token)))
    .slice(0, 4);
}

const existing = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) : { entries: [] };
const existingByPath = new Map((existing.entries || []).map((entry) => [entry.path, entry]));
const allFiles = walk(knowledgeRoot).map(rel).filter((item) => item !== 'README.md');

const entries = allFiles.map((relPath) => {
  const content = fs.readFileSync(path.join(knowledgeRoot, relPath), 'utf8');
  const type = getType(relPath);
  const old = existingByPath.get(relPath) || {};
  return {
    id: old.id || idFromPath(type, relPath),
    type: old.type || type,
    path: relPath,
    title: old.title || titleFromPath(relPath),
    tags: old.tags || [],
    appliesTo: old.appliesTo || [],
    priority: old.priority || 5,
    sections: extractHeadings(content),
    statusHints: inferStatusHints(relPath, content),
    riskLevel: inferRiskLevel(relPath, content),
    relatedDocs: inferRelatedDocs(relPath, allFiles),
  };
});

const output = {
  version: 2,
  generatedFor: 'shadow-cs knowledge base',
  generatedAt: new Date().toISOString(),
  entries,
};

fs.writeFileSync(indexPath, `${JSON.stringify(output, null, 2)}\n`);
console.log(`generated knowledge index: ${entries.length} entries`);
