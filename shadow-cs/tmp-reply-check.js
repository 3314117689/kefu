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
    text: '这边答辩展示图老师又让我改一下，明天中午前要，你顺便报个价。',
  });
  console.log(JSON.stringify({
    summary: result.conversation.summary,
    suggestedReply: result.conversation.ai.suggestedReply,
    rawSuggestedReply: result.conversation.ai.rawSuggestedReply,
    internalNote: result.conversation.ai.internalNote,
    handoff: result.conversation.ai.handoff,
  }, null, 2));
})();
