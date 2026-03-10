function formatReply(text) {
  return String(text || '').replace(/我是 AI[，,]?/g, '').trim();
}

function compactText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function splitSentences(text) {
  return compactText(text)
    .split(/[。！？!?]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

module.exports = {
  formatReply,
  compactText,
  splitSentences,
};
