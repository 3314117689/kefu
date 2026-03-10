const { formatReply, splitSentences } = require('../utils');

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

function runRewriter(reply) {
  let rewritten = formatReply(reply);
  rewritten = rewritten.replace(/可以先/g, '先');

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

module.exports = { runRewriter };
