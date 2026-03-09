function formatReply(text) {
  return String(text || '').replace(/我是 AI[，,]?/g, '').trim();
}

function compactText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

module.exports = {
  formatReply,
  compactText,
};
