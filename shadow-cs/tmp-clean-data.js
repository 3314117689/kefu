const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'web/data/conversations.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

for (const conversation of data.conversations) {
  conversation.messages = (conversation.messages || []).filter((msg) => !String(msg.text || '').includes('????'));

  if (conversation.id === 'conv_1') {
    conversation.status = '人工已回复';
    conversation.waitingHuman = false;
    conversation.summary = '人工已介入处理';
    if (conversation.ai) {
      conversation.ai.handoff = '否';
      conversation.ai.handoffReason = '人工已完成本轮处理';
    }
  }
}

fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
console.log('cleaned');
