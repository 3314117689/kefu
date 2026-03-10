const http = require('http');
const fs = require('fs');
const path = require('path');
const { createConversation, createMessage } = require('../src/models');
const { handleMessage } = require('../src/orchestrator');
const { loadStore, saveStore, dataFile } = require('./data-store');
const { enrichConversationWithKnowledge } = require('./knowledge-base');

const root = __dirname;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

let store = { conversations: [] };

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
  if (!conversation.ai) conversation.ai = {};
  if (!Array.isArray(conversation.messages)) conversation.messages = [];

  const intents = conversation.ai.intents || (conversation.ai.intent ? [conversation.ai.intent] : []);
  const intent = conversation.ai.intent || intents[0] || 'general_inquiry';
  const normalizedIntents = intents.length ? intents : [intent];
  const intentLabels = formatIntentLabels(normalizedIntents);

  conversation.ai.intent = intent;
  conversation.ai.intentLabel = formatIntentLabel(intent);
  conversation.ai.intents = normalizedIntents;
  conversation.ai.intentLabels = intentLabels;
  conversation.ai.route = conversation.ai.route || 'general-agent';
  conversation.ai.risk = conversation.ai.risk || (conversation.risk ? '高' : '无');
  conversation.ai.handoff = conversation.ai.handoff || (conversation.waitingHuman ? '是' : '否');
  conversation.ai.handoffReason = conversation.ai.handoffReason || (conversation.waitingHuman ? '待人工进一步处理' : '可由系统继续处理');
  conversation.ai.suggestedReply = conversation.ai.suggestedReply || conversation.ai.rawSuggestedReply || '你先把具体需求、截止时间和现有材料发我，我先帮你判断怎么推进。';
  conversation.ai.rawSuggestedReply = conversation.ai.rawSuggestedReply || conversation.ai.suggestedReply;
  conversation.ai.checklist = Array.isArray(conversation.ai.checklist) && conversation.ai.checklist.length
    ? conversation.ai.checklist
    : ['确认具体交付内容', '确认截止时间', '确认现有材料是否齐全'];
  conversation.ai.internalNote = conversation.ai.internalNote || `内部提示：${conversation.ai.checklist.join('、')}。`;

  if (!conversation.ai.trace) conversation.ai.trace = {};
  conversation.ai.trace.route = conversation.ai.trace.route || [conversation.ai.route];
  conversation.ai.trace.confidence = conversation.ai.trace.confidence ?? null;
  conversation.ai.trace.notes = conversation.ai.trace.notes || conversation.ai.handoffReason;
  conversation.ai.trace.riskHits = conversation.ai.trace.riskHits || [];
  conversation.ai.trace.intents = conversation.ai.trace.intents || conversation.ai.intents;
  conversation.ai.trace.intentLabels = formatIntentLabels(conversation.ai.trace.intents || []);
  conversation.ai.trace.mixed = conversation.ai.trace.mixed ?? ((conversation.ai.trace.intents || []).length > 1);

  if ((conversation.summary || '').includes('recent intent:') || (conversation.summary || '').includes('最近意图：')) {
    conversation.summary = conversation.ai.trace?.mixed
      ? `混合需求：${intentLabels.join(' / ')}`
      : `最近意图：${intentLabels.join(' / ')}`;
  } else if (!conversation.summary && intentLabels.length) {
    conversation.summary = conversation.ai.trace?.mixed
      ? `混合需求：${intentLabels.join(' / ')}`
      : `最近意图：${intentLabels.join(' / ')}`;
  }

  enrichConversationWithKnowledge(conversation);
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
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function persist() {
  await saveStore(store);
}

async function handleApi(req, res) {
  if (req.method === 'GET' && req.url === '/api/conversations') {
    store = await loadStore();
    store.conversations = store.conversations.map(normalizeConversation);
    return sendJson(res, 200, { conversations: store.conversations });
  }

  if (req.method === 'GET' && req.url === '/api/meta') {
    return sendJson(res, 200, { dataFile });
  }

  if (req.method === 'POST' && req.url === '/api/conversations') {
    try {
      const body = await parseBody(req);
      const name = String(body.name || '').trim();
      const channel = String(body.channel || '').trim() || '其他';
      const rawText = String(body.text || '').trim();

      if (!name) return sendJson(res, 400, { error: 'name is required' });
      if (!rawText) return sendJson(res, 400, { error: 'text is required' });

      const domainConversation = createConversation({ channel, customerName: name, sourceAccount: channel });
      const conversation = {
        id: domainConversation.conversationId,
        name,
        channel,
        status: '新线索',
        waitingHuman: false,
        risk: false,
        summary: '新建会话，待系统分析',
        isArchived: false,
        isRead: false,
        priority: 'normal',
        ai: {},
        messages: [],
      };

      const customerTime = nowTime();
      conversation.messages.push({ sender: 'customer', text: rawText, time: customerTime });

      const domainMessage = createMessage({ conversationId: conversation.id, senderType: 'customer', rawContent: rawText, messageType: 'text' });
      const result = handleMessage({ conversation: domainConversation, message: domainMessage });
      const aiTime = nowTime();
      conversation.messages.push({ sender: 'ai', text: result.reply, time: aiTime });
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
        handoffReason: result.trace.handoff.reason,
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
      store.conversations.unshift(conversation);
      await persist();
      return sendJson(res, 200, { conversation });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === 'POST' && req.url === '/api/message') {
    try {
      const body = await parseBody(req);
      const conversation = store.conversations.find((x) => x.id === body.conversationId);
      if (!conversation) return sendJson(res, 404, { error: 'conversation not found' });

      const rawText = String(body.text || '').trim();
      if (!rawText) return sendJson(res, 400, { error: 'text is required' });

      const customerTime = nowTime();
      conversation.isRead = false;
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
      await persist();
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
      await persist();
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
      conversation.isRead = true;
      conversation.waitingHuman = false;
      conversation.status = '人工已回复';
      conversation.summary = '人工已介入处理';
      conversation.ai.handoff = '否';
      conversation.ai.handoffReason = '人工已完成本轮处理';
      normalizeConversation(conversation);
      await persist();
      return sendJson(res, 200, { conversation });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === 'POST' && req.url === '/api/conversation-action') {
    try {
      const body = await parseBody(req);
      const conversation = store.conversations.find((x) => x.id === body.conversationId);
      if (!conversation) return sendJson(res, 404, { error: 'conversation not found' });

      const action = String(body.action || '').trim();
      const now = nowTime();

      if (action === 'mark_read') {
        conversation.isRead = true;
        conversation.messages.push({ sender: 'system', text: '系统：已标记为已读', time: now });
      } else if (action === 'toggle_archive') {
        conversation.isArchived = !conversation.isArchived;
        conversation.messages.push({ sender: 'system', text: `系统：已${conversation.isArchived ? '' : '取消'}归档`, time: now });
      } else if (action === 'set_priority') {
        const priority = ['low', 'normal', 'high'].includes(body.priority) ? body.priority : 'normal';
        conversation.priority = priority;
        const label = priority === 'high' ? '高优先级' : priority === 'low' ? '低优先级' : '普通优先级';
        conversation.messages.push({ sender: 'system', text: `系统：已调整为${label}`, time: now });
      } else if (action === 'waiting_material') {
        conversation.waitingHuman = false;
        conversation.status = '待客户补材料';
        conversation.summary = '等待客户补充材料';
        conversation.ai.handoff = '否';
        conversation.ai.handoffReason = '等待客户补充材料';
        conversation.isRead = true;
        conversation.messages.push({ sender: 'system', text: '系统：已标记为等待客户补材料', time: now });
      } else if (action === 'resolve_round') {
        conversation.waitingHuman = false;
        conversation.status = '本轮已完成';
        conversation.summary = '本轮处理已完成，待后续新消息';
        conversation.ai.handoff = '否';
        conversation.ai.handoffReason = '本轮已完成';
        conversation.isRead = true;
        conversation.messages.push({ sender: 'system', text: '系统：已标记为本轮已完成', time: now });
      } else {
        return sendJson(res, 400, { error: 'unsupported action' });
      }

      normalizeConversation(conversation);
      await persist();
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

const port = Number(process.env.SHADOW_CS_PORT || 3031);
server.listen(port, () => {
  console.log(`Shadow CS full web running at http://localhost:${port}`);
  console.log(`Data file: ${dataFile}`);
});
