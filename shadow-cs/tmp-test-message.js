const { createConversation, createMessage } = require('./src/models');
const { handleMessage } = require('./src/orchestrator');

const cases = [
  '老师刚反馈答辩展示图还得改一下，明天下午前要，顺便给我报个价。',
  '我先把材料发你，你帮我看看还缺什么。',
  '现在要修改程序报错，今晚之前能不能加急处理，多少钱？'
];

for (const rawContent of cases) {
  const conversation = createConversation({ channel: 'demo', customerName: '测试客户' });
  const message = createMessage({
    conversationId: conversation.conversationId,
    senderType: 'customer',
    rawContent,
  });

  const result = handleMessage({ conversation, message });
  console.log('---');
  console.log(rawContent);
  console.log(JSON.stringify({
    intent: result.conversation.intentType,
    intents: result.conversation.intentTags,
    status: result.conversation.status,
    handoff: result.trace.handoff,
    reply: result.reply,
  }, null, 2));
}
