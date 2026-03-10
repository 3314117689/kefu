const http = require('http');
const fs = require('fs');
const path = require('path');
const { createConversation, createMessage } = require('../src/models');
const { handleMessage } = require('../src/orchestrator');
const { loadStore, saveStore, dataFile } = require('./data-store');

const root = __dirname;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

let store = loadStore();

const INTENT_LABELS = {
  design_support: '设计支持',
  coding_support: '编程支持',
  academic_support: '学术支持',
  revision_request: '修改需求',
  material_check: '材料评估',
  pricing: '报价咨询',
  deadline: '工期咨询',
  general_inquiry: '通用咨询',
};

function formatIntentLabel(intent) {
  return INTENT_LABELS[intent] || intent;
}

function formatIntentLabels(intents = []) {
  return intents.map(formatIntentLabel);
}

function buildSummary(result) {
  const labels = formatIntentLabels(result.conversation.intentTags || [result.conversation.intentType]);
  if (result.message.needsHumanReview) {
    return `待人工：${result.trace.handoff.reason}`;
  }
  if (result.trace.route.isMixed) {
    return `混合需求：${labels.join(' / ')}`;
  }
  return `最近意图：${labels.join(' / ')}`;
}

function normalizeConversation(conversation) {
  if (!conversation.ai) return conversation;

  const intents = conversation.ai.intents || (conversation.ai.intent ? [conversation.ai.intent] : []);
  const intent = conversation.ai.intent || intents[0] || 'general_inquiry';
  const intentLabels = formatIntentLabels(intents.length ? intents : [intent]);

  conversation.ai.intent = intent;
  conversation.ai.intentLabel = formatIntentLabel(intent);
  conversation.ai.intents = intents.length ? intents : [intent];
  conversation.ai.intentLabels = intentLabels;

  if (conversation.ai.trace) {
    conversation.ai.trace.intents = conversation.ai.trace.intents || conversation.ai.intents;
    conversation.ai.trace.intentLabels = formatIntentLabels(conversation.ai.trace.intents || []);
  }

  if ((conversation.summary || '').includes('recent intent:') || (conversation.summary || '').includes('最近意图：')) {
    conversation.summary = conversation.ai.trace?.mixed
      ? `混合需求：${intentLabels.join(' / ')}`
      : `最近意图：${intentLabels.join(' / ')}`;
  } else if (!conversation.summary && intentLabels.length) {
    conversation.summary = conversation.ai.trace?.mixed
      ? `混合需求：${intentLabels.join(' / ')}`
      : `最近意图：${intentLabels.join(' / ')}`;
  }

  return conversation;
}

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function persist() {
  saveStore(store);
}

async function handleApi(req, res) {
  if (req.method === 'GET' && req.url === '/api/conversations') {
    store = loadStore();
    store.conversations = store.conversations.map(normalizeConversation);
    return sendJson(res, 200, { conversations: store.conversations });
  }

  if (req.method === 'GET' && req.url === '/api/meta') {
    return sendJson(res, 200, { dataFile });
  }

  if (req.method === 'POST' && req.url === '/api/message') {
    try {
      const body = await parseBody(req);
      const conversation = store.conversations.find((x) => x.id === body.conversationId);
      if (!conversation) return sendJson(res, 404, { error: 'conversation not found' });

      const rawText = String(body.text || '').trim();
      if (!rawText) return sendJson(res, 400, { error: 'text is required' });

      const customerTime = nowTime();
      conversation.messages.push({ sender: 'customer', text: rawText, time: customerTime });

      const domainConversation = createConversation({ channel: conversation.channel, customerName: conversation.name, sourceAccount: conversation.channel });
      domainConversation.conversationId = conversation.id;
      domainConversation.status = conversation.status;

      const domainMessage = createMessage({ conversationId: conversation.id, senderType: 'customer', rawContent: rawText, messageType: 'text' });
      const result = handleMessage({ conversation: domainConversation, message: domainMessage });

      const aiTime = nowTime();
      conversation.messages.push({ sender: 'ai', text: result.reply, time: aiTime });
      const handoffReason = result.trace.handoff.reason;
      conversation.status = result.conversation.status === 'pending_human' ? '待人工' : '跟进中';
      conversation.waitingHuman = Boolean(result.message.needsHumanReview);
      conversation.risk = result.trace.risk.riskLevel !== 'none';
      conversation.summary = buildSummary(result);
      conversation.ai = {
        intent: result.conversation.intentType,
        intentLabel: formatIntentLabel(result.conversation.intentType),
        intents: result.conversation.intentTags || [result.conversation.intentType],
        intentLabels: formatIntentLabels(result.conversation.intentTags || [result.conversation.intentType]),
        route: result.trace.domainResult.agent,
        risk: result.trace.risk.riskLevel === 'high' ? '高' : result.trace.risk.riskLevel === 'medium' ? '中' : result.trace.risk.riskLevel === 'low' ? '低' : '无',
        handoff: result.trace.handoff.handoff ? '是' : '否',
        suggestedReply: result.replyDraft || result.reply,
        rawSuggestedReply: result.reply,
        internalNote: result.internalNote || '',
        checklist: result.checklist || [],
        handoffReason,
        trace: {
          route: [
            result.trace.route.agent,
            result.trace.risk.agent,
            result.trace.domainResult.agent,
            result.trace.handoff.agent,
            result.trace.rewritten.agent,
          ],
          confidence: result.trace.route.confidence,
          notes: result.trace.handoff.reason,
          riskHits: result.trace.risk.hits,
          mixed: result.trace.route.isMixed,
          intents: result.trace.route.intents,
          intentLabels: formatIntentLabels(result.trace.route.intents),
        }
      };

      normalizeConversation(conversation);
      persist();
      return sendJson(res, 200, { conversation });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === 'POST' && req.url === '/api/takeover') {
    try {
      const body = await parseBody(req);
      const conversation = store.conversations.find((x) => x.id === body.conversationId);
      if (!conversation) return sendJson(res, 404, { error: 'conversation not found' });
      const reason = String(body.reason || '').trim() || '人工主动接管';
      conversation.waitingHuman = true;
      conversation.status = '人工接管中';
      conversation.summary = `人工接管中：${reason}`;
      conversation.ai.handoff = '是';
      conversation.ai.handoffReason = reason;
      conversation.messages.push({ sender: 'system', text: `系统：已转人工接管（${reason}）`, time: nowTime() });
      normalizeConversation(conversation);
      persist();
      return sendJson(res, 200, { conversation });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === 'POST' && req.url === '/api/human-reply') {
    try {
      const body = await parseBody(req);
      const conversation = store.conversations.find((x) => x.id === body.conversationId);
      if (!conversation) return sendJson(res, 404, { error: 'conversation not found' });

      const text = String(body.text || '').trim();
      if (!text) return sendJson(res, 400, { error: 'text is required' });

      conversation.messages.push({ sender: 'human', text, time: nowTime() });
      conversation.waitingHuman = false;
      conversation.status = '人工已回复';
      conversation.summary = '人工已介入处理';
      conversation.ai.handoff = '否';
      conversation.ai.handoffReason = '人工已完成本轮处理';
      normalizeConversation(conversation);
      persist();
      return sendJson(res, 200, { conversation });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) {
    const handled = await handleApi(req, res);
    if (handled !== false) return;
  }

  const reqPath = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(root, reqPath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain; charset=utf-8' });
    res.end(data);
  });
});

const port = 3031;
server.listen(port, () => {
  console.log(`Shadow CS full web running at http://localhost:${port}`);
  console.log(`Data file: ${dataFile}`);
});
