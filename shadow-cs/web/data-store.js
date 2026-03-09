const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'conversations.json');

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

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultData, null, 2), 'utf8');
  }
}

function loadStore() {
  ensureDataFile();
  const raw = fs.readFileSync(dataFile, 'utf8');
  return JSON.parse(raw);
}

function saveStore(data) {
  ensureDataFile();
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  loadStore,
  saveStore,
  dataFile,
};
