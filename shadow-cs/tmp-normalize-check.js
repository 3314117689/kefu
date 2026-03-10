const http = require('http');

http.get('http://127.0.0.1:3031/api/conversations', (res) => {
  let raw = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => raw += chunk);
  res.on('end', () => {
    const data = JSON.parse(raw);
    const sample = data.conversations.map((c) => ({
      id: c.id,
      intentLabel: c.ai && c.ai.intentLabel,
      checklistCount: c.ai && c.ai.checklist && c.ai.checklist.length,
      internalNote: c.ai && c.ai.internalNote,
      traceMixed: c.ai && c.ai.trace && c.ai.trace.mixed,
      suggestedReply: c.ai && c.ai.suggestedReply,
    }));
    console.log(JSON.stringify(sample, null, 2));
  });
}).on('error', (err) => {
  console.error(err.message);
  process.exit(1);
});
