const { detectIntent } = require('../rules');

function runIntentRouter(message) {
  const intent = detectIntent(message.normalizedContent);
  return {
    agent: 'intent-router-agent',
    intent,
    confidence: intent === 'general_inquiry' ? 0.6 : 0.82,
  };
}

module.exports = { runIntentRouter };
