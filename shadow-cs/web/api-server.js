const http = require('http');
const fs = require('fs');
const path = require('path');
const { createConversation, createMessage } = require('../src/models');
const { handleMessage } = require('../src/orchestrator');

const root = __dirname;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const store = {
  conversations: [
    {
      id: 'conv_1',
      name: '张同学',
      channel: '企业微信',
      status: '跟进中',
      waitingHuman: false,
      risk: false,
      summary: '学术支持 + 设计 + 程序混合需求',
      ai: {
        intent: 'mixed_support',
        route: 'academic-support-agent + design-support-agent + coding-support-agent',
        risk: '低',
        handoff: '否',
        suggestedReply: '先把专业、题目方向、截止时间，以及需要图还是程序支持说清楚，我先帮你拆需求和工作量。',
        trace: {
          route: ['intent-router-agent', 'risk-control-agent', 'academic-support-agent', 'rewriter-agent'],
          confidence: 0.84,
          notes: '当前会话疑似混合需求，后续应支持多标签意图。'
        }
      },
      messages: [
        { sender: 'customer', text: '你好，我这边论文要得比较急，还需要两张图和一点程序。', time: '17:42' },
        { sender: 'ai', text: '先把专业、题目方向、截止时间，以及图和程序分别需要到什么程度发我，我先帮你拆一下。', time: '17:43' },
      ]
    },
    {
      id: 'conv_2',
      name: '李老师',
      channel: '闲鱼',
      status: '待人工',
      waitingHuman: true,
      risk: true,
      summary: '客户表达高风险，需要人工接管',
      ai: {
        intent: 'academic_support',
        route: 'risk-control-agent -> handoff-agent',
        risk: '高',
        handoff: '是',
        suggestedReply: '这边先帮你整理需求，但具体承接方式需要人工进一步确认。你先把当前材料和截止时间发来。',
        trace: {
          route: ['intent-router-agent', 'risk-control-agent', 'handoff-agent'],
          confidence: 0.77,
          notes: '命中高风险关键词，系统建议不要自动承诺。'
        }
      },
      messages: [
        { sender: 'customer', text: '能不能直接代写，全包，查重低一点。', time: '16:11' },
        { sender: 'ai', text: '这类需求我先不直接给承诺。你先把背景、已有材料和目标发我，我先帮你整理成可评估的需求。', time: '16:12' },
      ]
    },
    {
      id: 'conv_3',
      name: '王女士',
      channel: '淘宝',
      status: '新线索',
      waitingHuman: false,
      risk: false,
      summary: '纯设计咨询',
      ai: {
        intent: 'design_support',
        route: 'design-support-agent',
        risk: '低',
        handoff: '否',
        suggestedReply: '设计这块可以先接。你把用途、风格、尺寸和截止时间发我，我先帮你判断工作量。',
        trace: {
          route: ['intent-router-agent', 'design-support-agent', 'rewriter-agent'],
          confidence: 0.82,
          notes: '常规设计咨询，可继续自动跟进。'
        }
      },
      messages: [
        { sender: 'customer', text: '可以帮我做答辩展示图吗？', time: '14:21' },
      ]
    }
  ]
};

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function toUiConversation(item) {
  return item;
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

async function handleApi(req, res) {
  if (req.method === 'GET' && req.url === '/api/conversations') {
    return sendJson(res, 200, { conversations: store.conversations.map(toUiConversation) });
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
      conversation.status = result.conversation.status === 'pending_human' ? '待人工' : '跟进中';
      conversation.waitingHuman = Boolean(result.message.needsHumanReview);
      conversation.risk = Boolean(result.trace.risk.isHighRisk);
      conversation.summary = `最近意图：${result.conversation.intentType}`;
      conversation.ai = {
        intent: result.conversation.intentType,
        route: result.trace.domainResult.agent,
        risk: result.trace.risk.isHighRisk ? '高' : '低',
        handoff: result.trace.handoff.handoff ? '是' : '否',
        suggestedReply: result.reply,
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
        }
      };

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
      conversation.waitingHuman = true;
      conversation.status = '人工接管中';
      conversation.ai.handoff = '是';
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
});
