const { shouldHandoff } = require('../rules');

function runHandoff({ risk, confidence, intent }) {
  const handoff = shouldHandoff({ risk, confidence, intent });
  return {
    agent: 'handoff-agent',
    handoff,
    reason: handoff ? '高风险或需要人工复核' : '可由系统继续处理',
  };
}

module.exports = { runHandoff };
