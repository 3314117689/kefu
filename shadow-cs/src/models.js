function createConversation({ channel = 'demo', customerName = '匿名客户', sourceAccount = 'demo-account' } = {}) {
  return {
    conversationId: `conv_${Date.now()}`,
    channel,
    customerName,
    sourceAccount,
    status: 'new',
    intentType: 'unknown',
    priority: 'normal',
    assignedTo: 'shadow',
    riskFlags: [],
    paymentRestrictionFlag: false,
    createdAt: new Date().toISOString(),
    lastMessageAt: null,
  };
}

function createMessage({ conversationId, senderType = 'customer', rawContent = '', messageType = 'text' } = {}) {
  return {
    messageId: `msg_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
    conversationId,
    senderType,
    rawContent,
    normalizedContent: String(rawContent || '').trim(),
    messageType,
    timestamp: new Date().toISOString(),
    intentSnapshot: 'unknown',
    handledByAgent: null,
    confidence: 0,
    needsHumanReview: false,
  };
}

module.exports = {
  createConversation,
  createMessage,
};
