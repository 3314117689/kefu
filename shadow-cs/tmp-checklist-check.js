const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({ hostname: '127.0.0.1', port: 3031, path, method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(data) } }, (res) => {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => raw += chunk);
      res.on('end', () => resolve(JSON.parse(raw)));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

(async () => {
  const result = await post('/api/message', {
    conversationId: 'conv_3',
    text: '这个答辩展示图还得改，明晚前要，你先看看我现有材料够不够。',
  });
  console.log(JSON.stringify({
    suggestedReply: result.conversation.ai.suggestedReply,
    internalNote: result.conversation.ai.internalNote,
    checklist: result.conversation.ai.checklist,
  }, null, 2));
})();
