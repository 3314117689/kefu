const state = {
  activeConversationId: 'conv_1',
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

const conversationList = document.getElementById('conversationList');
const chatHeader = document.getElementById('chatHeader');
const messageList = document.getElementById('messageList');
const aiSummary = document.getElementById('aiSummary');
const suggestedReply = document.getElementById('suggestedReply');
const tracePanel = document.getElementById('tracePanel');
const messageInput = document.getElementById('messageInput');
const simulateBtn = document.getElementById('simulateBtn');
const takeoverBtn = document.getElementById('takeoverBtn');
const useReplyBtn = document.getElementById('useReplyBtn');
const searchInput = document.getElementById('searchInput');

function getActiveConversation() {
  return state.conversations.find((item) => item.id === state.activeConversationId);
}

function renderConversationList() {
  const keyword = searchInput.value.trim();
  const filtered = state.conversations.filter((item) => {
    if (!keyword) return true;
    return [item.name, item.channel, item.summary, item.messages[item.messages.length - 1]?.text || '']
      .join(' ')
      .includes(keyword);
  });

  conversationList.innerHTML = filtered.map((item) => {
    const lastMsg = item.messages[item.messages.length - 1]?.text || '暂无消息';
    return `
      <div class="conversation-item ${item.id === state.activeConversationId ? 'active' : ''}" data-id="${item.id}">
        <div class="conversation-top">
          <div class="conversation-name">${item.name}</div>
          <div class="conversation-meta">${item.channel}</div>
        </div>
        <div class="conversation-preview">${lastMsg}</div>
        <div class="conversation-bottom">
          <div class="conversation-meta">${item.status}</div>
          <div class="conversation-meta">${item.messages[item.messages.length - 1]?.time || '--:--'}</div>
        </div>
        <div class="badges">
          ${item.waitingHuman ? '<span class="badge warning">待人工</span>' : ''}
          ${item.risk ? '<span class="badge danger">风险</span>' : ''}
          <span class="badge">${item.ai.intent}</span>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.conversation-item').forEach((el) => {
    el.addEventListener('click', () => {
      state.activeConversationId = el.dataset.id;
      render();
    });
  });
}

function renderChatHeader(conversation) {
  chatHeader.innerHTML = `
    <h2>${conversation.name}</h2>
    <p>${conversation.channel} · ${conversation.status} · ${conversation.summary}</p>
  `;
}

function renderMessages(conversation) {
  messageList.innerHTML = conversation.messages.map((msg) => `
    <div class="message-row ${msg.sender}">
      <div class="message-bubble">
        <div>${msg.text}</div>
        <div class="message-meta">${msg.sender === 'customer' ? '客户' : msg.sender === 'ai' ? 'AI' : '人工'} · ${msg.time}</div>
      </div>
    </div>
  `).join('');
  messageList.scrollTop = messageList.scrollHeight;
}

function renderInspector(conversation) {
  const info = [
    ['当前意图', conversation.ai.intent],
    ['推荐路由', conversation.ai.route],
    ['风险等级', conversation.ai.risk],
    ['建议转人工', conversation.ai.handoff],
    ['会话状态', conversation.status],
  ];

  aiSummary.innerHTML = info.map(([label, value]) => `
    <div class="kv-item">
      <div class="kv-label">${label}</div>
      <div class="kv-value">${value}</div>
    </div>
  `).join('');

  suggestedReply.textContent = conversation.ai.suggestedReply;
  tracePanel.textContent = JSON.stringify(conversation.ai.trace, null, 2);
}

function render() {
  const active = getActiveConversation();
  renderConversationList();
  renderChatHeader(active);
  renderMessages(active);
  renderInspector(active);
}

simulateBtn.addEventListener('click', () => {
  const text = messageInput.value.trim();
  if (!text) return;

  const active = getActiveConversation();
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  active.messages.push({ sender: 'customer', text, time });
  active.messages.push({ sender: 'ai', text: active.ai.suggestedReply, time });
  active.status = active.waitingHuman ? '待人工' : '跟进中';
  messageInput.value = '';
  render();
});

takeoverBtn.addEventListener('click', () => {
  const active = getActiveConversation();
  active.waitingHuman = true;
  active.status = '人工接管中';
  active.ai.handoff = '是';
  render();
});

useReplyBtn.addEventListener('click', () => {
  messageInput.value = getActiveConversation().ai.suggestedReply;
  messageInput.focus();
});

searchInput.addEventListener('input', renderConversationList);

render();
