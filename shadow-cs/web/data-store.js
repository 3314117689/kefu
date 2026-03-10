const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'conversations.json');
const dbFile = path.join(dataDir, 'shadow-cs.sqlite');

const INTENT_LABELS = {
  design_support: '设计支持',
  coding_support: '编程支持',
  academic_support: '学术支持',
  revision_request: '修改需求',
  material_check: '材料评估',
  pricing: '报价咨询',
  deadline: '工期咨询',
  general_inquiry: '通用咨询',
  mixed_support: '混合需求',
};

const defaultData = {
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
        { sender: 'ai', text: '先把专业、题目方向、截止时间，以及图和程序分别需要到什么程度发我，我先帮你拆一下。', time: '17:43' }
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
        { sender: 'ai', text: '这类需求我先不直接给承诺。你先把背景、已有材料和目标发我，我先帮你整理成可评估的需求。', time: '16:12' }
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
        { sender: 'customer', text: '可以帮我做答辩展示图吗？', time: '14:21' }
      ]
    }
  ]
};

let sqlJsReady;

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

function getSqlJs() {
  if (!sqlJsReady) {
    sqlJsReady = initSqlJs({
      locateFile: (file) => path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', file),
    });
  }
  return sqlJsReady;
}

function formatIntentLabel(intent) {
  return INTENT_LABELS[intent] || intent || '通用咨询';
}

function normalizeStringArray(input, fallback = []) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(/[、,，/|+\s]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [...fallback];
}

function normalizeMessage(message) {
  if (!message || typeof message !== 'object') return null;
  const sender = ['customer', 'ai', 'human', 'system'].includes(message.sender) ? message.sender : 'system';
  const text = String(message.text || '').trim();
  const time = String(message.time || '').trim() || '--:--';
  if (!text) return null;
  return { sender, text, time };
}

function normalizeConversation(conversation) {
  const item = conversation && typeof conversation === 'object' ? { ...conversation } : {};
  item.id = String(item.id || `conv_${Date.now()}`);
  item.name = String(item.name || '未命名客户').trim() || '未命名客户';
  item.channel = String(item.channel || '其他').trim() || '其他';
  item.status = String(item.status || '跟进中').trim() || '跟进中';
  item.waitingHuman = Boolean(item.waitingHuman || item.status === '待人工' || item.status === '人工接管中');
  item.risk = Boolean(item.risk);
  item.summary = String(item.summary || '').trim();
  item.isArchived = Boolean(item.isArchived);
  item.isRead = item.isRead === undefined ? true : Boolean(item.isRead);
  item.priority = ['low', 'normal', 'high'].includes(item.priority) ? item.priority : 'normal';

  const ai = item.ai && typeof item.ai === 'object' ? { ...item.ai } : {};
  const intents = normalizeStringArray(ai.intents, ai.intent ? [ai.intent] : []);
  const intent = String(ai.intent || intents[0] || 'general_inquiry').trim() || 'general_inquiry';
  const normalizedIntents = intents.length ? intents : [intent];
  const intentLabels = normalizedIntents.map(formatIntentLabel);
  const checklist = normalizeStringArray(ai.checklist, ['确认具体交付内容', '确认截止时间', '确认现有材料是否齐全']);
  const trace = ai.trace && typeof ai.trace === 'object' ? { ...ai.trace } : {};

  trace.route = normalizeStringArray(trace.route, ai.route ? [ai.route] : ['general-agent']);
  trace.confidence = typeof trace.confidence === 'number' ? trace.confidence : null;
  trace.notes = String(trace.notes || ai.handoffReason || '').trim() || '可由系统继续处理';
  trace.riskHits = normalizeStringArray(trace.riskHits, []);
  trace.intents = normalizeStringArray(trace.intents, normalizedIntents);
  trace.intentLabels = normalizeStringArray(trace.intentLabels, trace.intents.map(formatIntentLabel));
  trace.mixed = typeof trace.mixed === 'boolean' ? trace.mixed : trace.intents.length > 1;

  ai.intent = intent;
  ai.intentLabel = String(ai.intentLabel || formatIntentLabel(intent)).trim() || formatIntentLabel(intent);
  ai.intents = normalizedIntents;
  ai.intentLabels = intentLabels;
  ai.route = String(ai.route || trace.route[trace.route.length - 1] || 'general-agent').trim() || 'general-agent';
  ai.risk = String(ai.risk || (item.risk ? '高' : '无')).trim() || (item.risk ? '高' : '无');
  ai.handoff = String(ai.handoff || (item.waitingHuman ? '是' : '否')).trim() || (item.waitingHuman ? '是' : '否');
  ai.handoffReason = String(ai.handoffReason || (item.waitingHuman ? '待人工进一步处理' : '可由系统继续处理')).trim() || (item.waitingHuman ? '待人工进一步处理' : '可由系统继续处理');
  ai.suggestedReply = String(ai.suggestedReply || ai.rawSuggestedReply || '你先把具体需求、截止时间和现有材料发我，我先帮你判断怎么推进。').trim();
  ai.rawSuggestedReply = String(ai.rawSuggestedReply || ai.suggestedReply).trim();
  ai.checklist = checklist;
  ai.internalNote = String(ai.internalNote || `内部提示：${checklist.join('、')}。`).trim();
  ai.trace = trace;

  const messages = Array.isArray(item.messages)
    ? item.messages.map(normalizeMessage).filter(Boolean)
    : [];
  item.messages = messages;

  if (!item.summary) {
    item.summary = trace.mixed
      ? `混合需求：${intentLabels.join(' / ')}`
      : `最近意图：${intentLabels.join(' / ')}`;
  }

  item.ai = ai;
  return item;
}

function openDatabase(SQL) {
  ensureDataDir();
  const buffer = fs.existsSync(dbFile) ? fs.readFileSync(dbFile) : null;
  const db = buffer ? new SQL.Database(buffer) : new SQL.Database();
  db.run(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  migrateLegacyJsonIfNeeded(db);
  return db;
}

function migrateLegacyJsonIfNeeded(db) {
  const result = db.exec('SELECT COUNT(*) AS count FROM conversations;');
  const count = result[0]?.values?.[0]?.[0] || 0;
  if (count > 0) return;

  let seed = defaultData;
  if (fs.existsSync(dataFile)) {
    try {
      seed = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    } catch (_) {
      seed = defaultData;
    }
  }

  const items = Array.isArray(seed.conversations) ? seed.conversations.map(normalizeConversation) : [];
  const stmt = db.prepare('INSERT OR REPLACE INTO conversations (id, payload, updated_at) VALUES (?, ?, ?)');
  const now = new Date().toISOString();
  for (const conversation of items) {
    stmt.run([conversation.id, JSON.stringify(conversation), now]);
  }
  stmt.free();
  persistDb(db);
}

function persistDb(db) {
  const data = db.export();
  fs.writeFileSync(dbFile, Buffer.from(data));
}

async function loadStore() {
  const SQL = await getSqlJs();
  const db = openDatabase(SQL);
  const result = db.exec('SELECT payload FROM conversations ORDER BY updated_at DESC, id DESC;');
  const conversations = (result[0]?.values || []).map(([payload]) => normalizeConversation(JSON.parse(payload)));
  db.close();
  return { conversations };
}

async function saveStore(data) {
  const SQL = await getSqlJs();
  const db = openDatabase(SQL);
  const conversations = Array.isArray(data?.conversations) ? data.conversations.map(normalizeConversation) : [];

  db.run('DELETE FROM conversations;');
  const stmt = db.prepare('INSERT OR REPLACE INTO conversations (id, payload, updated_at) VALUES (?, ?, ?)');
  const now = new Date().toISOString();
  for (const conversation of conversations) {
    stmt.run([conversation.id, JSON.stringify(conversation), now]);
  }
  stmt.free();
  persistDb(db);
  db.close();
}

module.exports = {
  loadStore,
  saveStore,
  dataFile,
  dbFile,
  normalizeConversation,
};
