const { formatReply } = require('../utils');

function runRewriter(reply) {
  let rewritten = formatReply(reply);
  rewritten = rewritten.replace(/可以先/g, '先');
  return {
    agent: 'rewriter-agent',
    reply: rewritten,
  };
}

module.exports = { runRewriter };
