const { createConversation, createMessage } = require('./models');
const { handleMessage } = require('./orchestrator');

function demo() {
  const conversation = createConversation({
    channel: 'demo',
    customerName: '测试客户',
  });

  const message = createMessage({
    conversationId: conversation.conversationId,
    senderType: 'customer',
    rawContent: '我这边有个论文，还需要图和一点程序，多久能做，怎么收费？另外老师刚反馈还要我改一下。',
  });

  const result = handleMessage({ conversation, message });

  console.log('=== Shadow CS Demo ===');
  console.log('Intent:', result.conversation.intentType);
  console.log('Status:', result.conversation.status);
  console.log('Reply:', result.reply);
  console.log('Trace:', JSON.stringify(result.trace, null, 2));
}

demo();
