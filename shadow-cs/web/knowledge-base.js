const fs = require('fs');
const path = require('path');

const knowledgeRoot = path.join(__dirname, '..', 'knowledge');
const indexPath = path.join(knowledgeRoot, 'index.json');

const INTENT_DOCS = {
  academic_support: 'intents/literature-review.md',
  revision_request: 'intents/revision.md',
  material_check: 'intents/material-check.md',
  pricing: 'intents/pricing.md',
  deadline: 'intents/deadline.md',
};

const STATUS_REPLY_DOCS = {
  '待客户补材料': 'replies/waiting-material.md',
  '本轮已完成': 'replies/need-clarification.md',
  '人工接管中': 'policy/handoff-rules.md',
  '人工已回复': 'replies/need-clarification.md',
};

function readIndex() {
  if (!fs.existsSync(indexPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    return Array.isArray(parsed.entries) ? parsed.entries : [];
  } catch {
    return [];
  }
}

function scoreIndexedEntry(entry, conversation, type) {
  const intent = conversation?.ai?.intent;
  const status = conversation?.status;
  const applies = entry.appliesTo || [];
  const tags = entry.tags || [];
  let score = entry.priority || 0;

  if (applies.includes(intent)) score += 100;
  else if (applies.includes('all')) score += 10;

  if (type === 'reply') {
    if (status === '待客户补材料' && entry.path === 'replies/waiting-material.md') score += 120;
    if (status === '人工接管中' && entry.path === 'replies/rejection-and-handoff.md') score += 120;
    if (conversation?.waitingHuman && entry.path === 'replies/rejection-and-handoff.md') score += 100;
    if (conversation?.risk && entry.path === 'replies/risk-control.md') score += 90;
    if (intent === 'deadline' && entry.path === 'replies/deadline.md') score += 120;
    if (intent === 'general_inquiry' && entry.path === 'replies/first-contact.md') score += 110;
  }

  if (type === 'policy') {
    if (conversation?.waitingHuman && entry.path === 'policy/handoff-rules.md') score += 120;
    if (conversation?.risk && entry.path === 'policy/risk-keywords.md') score += 90;
    if (conversation?.risk && entry.path === 'policy/compliance-boundaries.md') score += 80;
  }

  if (status && tags.includes(status)) score += 20;
  return score;
}

function findIndexedDoc(type, conversation, fallbackPath) {
  const entries = readIndex().filter((entry) => entry.type === type);
  if (!entries.length) return fallbackPath;
  const ranked = entries
    .map((entry) => ({ entry, score: scoreIndexedEntry(entry, conversation, type) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return fallbackPath;
  return ranked[0].entry.path || fallbackPath;
}

function readDoc(relativePath) {
  if (!relativePath) return null;
  const fullPath = path.join(knowledgeRoot, relativePath);
  if (!fs.existsSync(fullPath)) return null;
  return {
    path: relativePath,
    content: fs.readFileSync(fullPath, 'utf8'),
  };
}

function pickReplyDoc(conversation) {
  if (conversation.status === '人工接管中' || conversation.waitingHuman) {
    return 'replies/rejection-and-handoff.md';
  }
  if (conversation.risk) {
    return 'replies/risk-control.md';
  }
  if (conversation.status && STATUS_REPLY_DOCS[conversation.status]) {
    return STATUS_REPLY_DOCS[conversation.status];
  }
  const intent = conversation?.ai?.intent;
  if (intent === 'general_inquiry') return 'replies/first-contact.md';
  if (intent === 'deadline') return 'replies/deadline.md';
  return INTENT_DOCS[intent] || 'replies/need-clarification.md';
}

function pickIndexedDocs(type, conversation, limit = 2) {
  const entries = readIndex().filter((entry) => entry.type === type);
  const intent = conversation?.ai?.intent;
  const status = conversation?.status;
  const text = [conversation?.lastCustomerMessage, conversation?.lastMessage, conversation?.ai?.summary].filter(Boolean).join(' ');

  const matches = entries.filter((entry) => {
    const applies = entry.appliesTo || [];
    const tags = entry.tags || [];
    return applies.includes(intent)
      || applies.includes('all')
      || (status && tags.includes(status))
      || (text && tags.some((tag) => text.includes(tag)));
  });

  matches.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  return matches.slice(0, limit);
}

function buildKnowledgeHints(conversation) {
  const intent = conversation?.ai?.intent || 'general_inquiry';
  const intentDocPath = findIndexedDoc('intent', conversation, INTENT_DOCS[intent]);
  const replyDocPath = findIndexedDoc('reply', conversation, pickReplyDoc(conversation));
  const policyFallback = conversation?.waitingHuman
    ? 'policy/handoff-rules.md'
    : conversation?.risk
      ? 'policy/risk-keywords.md'
      : 'policy/forbidden-promises.md';
  const policyDocPath = findIndexedDoc('policy', conversation, policyFallback);

  const intentDoc = readDoc(intentDocPath);
  const replyDoc = readDoc(replyDocPath);
  const policyDoc = readDoc(policyDocPath);
  const caseDocs = pickIndexedDocs('case', conversation).map((entry) => readDoc(entry.path)).filter(Boolean);
  const faqDocs = pickIndexedDocs('faq', conversation).map((entry) => readDoc(entry.path)).filter(Boolean);

  return {
    intentDoc,
    replyDoc,
    policyDoc,
    caseDocs,
    faqDocs,
  };
}

function extractSection(docContent, heading) {
  if (!docContent) return [];
  const lines = docContent.split(/\r?\n/);
  const startIndex = lines.findIndex((line) => line.trim() === `## ${heading}` || line.trim() === `### ${heading}`);
  if (startIndex === -1) return [];

  const collected = [];
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^##\s+/.test(line) || /^###\s+/.test(line)) break;
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) collected.push(trimmed.slice(2).trim());
    else if (trimmed && !trimmed.startsWith('#')) collected.push(trimmed);
  }
  return collected.filter(Boolean);
}

function extractFaqHighlights(docContent) {
  if (!docContent) return [];
  const lines = docContent.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const highlights = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('## 问：')) {
      const question = line.replace(/^## 问：/, '').trim();
      const answerLine = lines[i + 1] && lines[i + 1].startsWith('答：') ? lines[i + 1].replace(/^答：/, '').trim() : '';
      highlights.push(answerLine ? `问：${question}｜答：${answerLine}` : `问：${question}`);
    }
  }
  return highlights;
}

function enrichConversationWithKnowledge(conversation) {
  const hints = buildKnowledgeHints(conversation);
  if (!conversation.ai) conversation.ai = {};

  conversation.ai.knowledge = {
    intentDoc: hints.intentDoc?.path || null,
    replyDoc: hints.replyDoc?.path || null,
    policyDoc: hints.policyDoc?.path || null,
    caseDocs: hints.caseDocs.map((doc) => doc.path),
    faqDocs: hints.faqDocs.map((doc) => doc.path),
    requiredInfo: extractSection(hints.intentDoc?.content, '需要先确认的信息'),
    suggestedReplies: extractSection(hints.replyDoc?.content, '可直接发送模板'),
    riskGuidance: extractSection(hints.policyDoc?.content, '推荐替代表达'),
    handoffSignals: extractSection(readDoc('policy/handoff-rules.md')?.content, '触发转人工的核心条件'),
    caseHighlights: hints.caseDocs.flatMap((doc) => extractSection(doc.content, '正确处理思路')).slice(0, 6),
    faqHighlights: hints.faqDocs.flatMap((doc) => extractFaqHighlights(doc.content)).slice(0, 6),
  };

  if ((!conversation.ai.checklist || !conversation.ai.checklist.length) && conversation.ai.knowledge.requiredInfo.length) {
    conversation.ai.checklist = conversation.ai.knowledge.requiredInfo;
  }

  if (conversation.ai.knowledge.suggestedReplies.length) {
    conversation.ai.suggestedReply = conversation.ai.knowledge.suggestedReplies[0];
  }

  if (conversation.ai.knowledge.riskGuidance.length) {
    conversation.ai.internalNote = `知识库提示：${conversation.ai.knowledge.riskGuidance.join('；')}`;
  }

  if (!conversation.ai.internalNote && conversation.ai.knowledge.caseHighlights.length) {
    conversation.ai.internalNote = `案例参考：${conversation.ai.knowledge.caseHighlights.slice(0, 2).join('；')}`;
  }

  return conversation;
}

module.exports = {
  enrichConversationWithKnowledge,
};
