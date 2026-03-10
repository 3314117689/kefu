const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3031,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(data),
      },
    }, (res) => {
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
    text: '老师刚反馈答辩展示图还得改一下，明天下午前要，顺便给我报个价。',
  });

  console.log(JSON.stringify({
    summary: result.conversation.summary,
    intent: result.conversation.ai.intent,
    intentLabel: result.conversation.ai.intentLabel,
    intentLabels: result.conversation.ai.intentLabels,
    traceIntents: result.conversation.ai.trace.intentLabels || result.conversation.ai.trace.intents,
    handoff: result.conversation.ai.handoff,
  }, null, 2));
})();
