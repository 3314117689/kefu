const { formatReply, splitSentences } = require('../utils');

const STYLE_PREFIX = {
  academic_support: '这边先帮你看学术这块，',
  design_support: '设计这块我先帮你过一下，',
  coding_support: '编程这块我先帮你评估下，',
  revision_request: '修改这类我先帮你捋一下，',
  material_check: '材料我先帮你初看一下，',
  pricing: '报价这块先别急，',
  deadline: '时间这块先帮你卡一下节点，',
  general_inquiry: '我先帮你理一下，',
};

function buildChecklist(reply) {
  const text = String(reply || '');
  const items = [];

  items.push('确认具体交付内容');

  if (/截止|时间|工期|今晚|明天/.test(text)) {
    items.push('确认最晚截止时间');
    items.push('确认当前完成进度');
  }
  if (/价格|报价|收费/.test(text)) {
    items.push('确认是否需要先评估再报价');
  }
  if (/材料|资料|原稿|版本/.test(text)) {
    items.push('确认是否已有材料 / 原稿 / 附件');
  }

  items.push('确认现有材料是否齐全');
  return [...new Set(items)].slice(0, 5);
}

function buildInternalNote(reply) {
  const checklist = buildChecklist(reply);
  return `内部提示：${checklist.join('、')}。`;
}

function applyStyleTemplate(reply, meta = {}) {
  let text = formatReply(reply).replace(/可以先/g, '先');
  const prefix = STYLE_PREFIX[meta.intentType] || STYLE_PREFIX.general_inquiry;

  if (meta.isHighRisk) {
    text = `这类内容我这边先不直接承诺，${text}`;
  } else if (meta.needsHumanReview) {
    text = `${prefix}${text}`;
    if (!/人工/.test(text)) {
      text += ' 这边我会先转人工再继续跟。';
    }
  } else {
    text = `${prefix}${text}`;
  }

  text = text
    .replace(/我先帮你判断/g, '我先帮你看下')
    .replace(/你先把/g, '你先把')
    .replace(/先帮你/g, '先帮你')
    .replace(/适合走哪种支持方式/g, '适合怎么往下推进');

  return text;
}

function runRewriter(reply, meta = {}) {
  const rewritten = applyStyleTemplate(reply, meta);

  const sentences = splitSentences(rewritten);
  const customerReply = sentences.length > 1 ? `${sentences[0]}。${sentences[1]}。` : rewritten;

  const checklist = buildChecklist(rewritten);

  return {
    agent: 'rewriter-agent',
    reply: rewritten,
    customerReply,
    internalNote: buildInternalNote(rewritten),
    checklist,
  };
}

module.exports = { runRewriter, applyStyleTemplate };
