const { detectIntent } = require('../rules');

function runIntentRouter(message) {
  const result = detectIntent(message.normalizedContent);
  return {
    agent: 'intent-router-agent',
    intent: result.primaryIntent,
    intents: result.intents,
    isMixed: result.isMixed,
    confidence: result.primaryIntent === 'general_inquiry' ? 0.6 : result.isMixed ? 0.78 : 0.84,
  };
}

module.exports = { runIntentRouter };
