const { detectRisks } = require('../rules');

function runRiskControl(message) {
  const risk = detectRisks(message.normalizedContent);
  return {
    agent: 'risk-control-agent',
    ...risk,
  };
}

module.exports = { runRiskControl };
