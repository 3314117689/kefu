const { formatReply, splitSentences } = require('../utils');

function buildInternalNote(reply) {
  const text = String(reply || '');
  if (/截止|时间|工期|今晚|明天/.test(text)) {
    return '内部提示：优先确认截止时间、当前进度、是否已有材料。';
  }
  if (/价格|报价|收费/.test(text)) {
    return '内部提示：先收集需求范围、交付内容和时间要求，再决定是否报价。';
  }
  if (/材料|资料|原稿|版本/.test(text)) {
    return '内部提示：先让对方把现有材料、当前版本和具体要求发来。';
  }
  return '内部提示：先补齐需求范围、交付内容、截止时间和现有材料。';
}

function runRewriter(reply) {
  let rewritten = formatReply(reply);
  rewritten = rewritten.replace(/可以先/g, '先');

  const sentences = splitSentences(rewritten);
  const customerReply = sentences.length > 1 ? `${sentences[0]}。${sentences[1]}。` : rewritten;

  return {
    agent: 'rewriter-agent',
    reply: rewritten,
    customerReply,
    internalNote: buildInternalNote(rewritten),
  };
}

module.exports = { runRewriter };
