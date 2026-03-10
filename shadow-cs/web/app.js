const state = {
  activeConversationId: null,
  conversations: [],
  humanDrafts: {},
  draftSources: {},
  messageDrafts: {},
  filters: {
    status: 'all',
    channel: 'all',
  },
};

const conversationList = document.getElementById('conversationList');
const chatHeader = document.getElementById('chatHeader');
const chatOverviewBar = document.getElementById('chatOverviewBar');
const messageList = document.getElementById('messageList');
const aiSummary = document.getElementById('aiSummary');
const checklistPanel = document.getElementById('checklistPanel');
const suggestedReply = document.getElementById('suggestedReply');
const internalNote = document.getElementById('internalNote');
const recommendedActions = document.getElementById('recommendedActions');
const knowledgeMeta = document.getElementById('knowledgeMeta');
const knowledgeRequiredInfo = document.getElementById('knowledgeRequiredInfo');
const knowledgeHandoffSignals = document.getElementById('knowledgeHandoffSignals');
const knowledgeCaseDocs = document.getElementById('knowledgeCaseDocs');
const knowledgeCaseHighlights = document.getElementById('knowledgeCaseHighlights');
const knowledgeFaqDocs = document.getElementById('knowledgeFaqDocs');
const knowledgeFaqHighlights = document.getElementById('knowledgeFaqHighlights');
const knowledgeRiskGuidance = document.getElementById('knowledgeRiskGuidance');
const tracePanel = document.getElementById('tracePanel');
const messageInput = document.getElementById('messageInput');
const messageDraftHint = document.getElementById('messageDraftHint');
const messageGuardHint = document.getElementById('messageGuardHint');
const humanReplyInput = document.getElementById('humanReplyInput');
const humanDraftHint = document.getElementById('humanDraftHint');
const draftSourceHint = document.getElementById('draftSourceHint');
const simulateBtn = document.getElementById('simulateBtn');
const takeoverBtn = document.getElementById('takeoverBtn');
const sendHumanReplyBtn = document.getElementById('sendHumanReplyBtn');
const clearSuggestedBtn = document.getElementById('clearSuggestedBtn');
const replaceReplyBtn = document.getElementById('replaceReplyBtn');
const useReplyBtn = document.getElementById('useReplyBtn');
const searchInput = document.getElementById('searchInput');
const sidebarStats = document.getElementById('sidebarStats');
const statusFilter = document.getElementById('statusFilter');
const channelFilter = document.getElementById('channelFilter');
const newConversationName = document.getElementById('newConversationName');
const newConversationChannel = document.getElementById('newConversationChannel');
const newConversationMessage = document.getElementById('newConversationMessage');
const createConversationBtn = document.getElementById('createConversationBtn');
const markReadBtn = document.getElementById('markReadBtn');
const archiveBtn = document.getElementById('archiveBtn');
const prioritySelect = document.getElementById('prioritySelect');
const waitingMaterialBtn = document.getElementById('waitingMaterialBtn');
const resolveBtn = document.getElementById('resolveBtn');

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'request failed');
  return data;
}

const intentTextMap = {
  design_support: '设计支持',
  coding_support: '编程支持',
  academic_support: '学术支持',
  revision_request: '修改需求',
  material_check: '材料评估',
  pricing: '报价咨询',
  deadline: '工期咨询',
  general_inquiry: '通用咨询',
};

function beautifyMessageText(text) {
  let output = String(text || '');
  for (const [raw, label] of Object.entries(intentTextMap)) {
    output = output.replaceAll(raw, label);
  }
  return output;
}

function getActiveConversation() {
  return state.conversations.find((item) => item.id === state.activeConversationId) || state.conversations[0];
}

function switchConversation(nextId) {
  const currentId = state.activeConversationId;
  if (currentId && currentId !== nextId) {
    state.humanDrafts[currentId] = humanReplyInput.value;
    state.messageDrafts[currentId] = messageInput.value;
  }

  state.activeConversationId = nextId;
  messageInput.value = state.messageDrafts[nextId] || '';
  humanReplyInput.value = state.humanDrafts[nextId] || '';
  if (!state.humanDrafts[nextId]) {
    state.draftSources[nextId] = '';
  }
  render();
}

function getStatusTone(item) {
  if (item.waitingHuman) return 'warning';
  if (item.risk) return 'danger';
  if (item.ai?.trace?.mixed) return 'mixed';
  return 'normal';
}

function getStatusLabel(item) {
  if (item.waitingHuman) return '待人工';
  if (item.risk) return '风险';
  if (item.ai?.trace?.mixed) return '混合需求';
  return '跟进中';
}

function getPriorityLabel(priority) {
  if (priority === 'high') return '高优先级';
  if (priority === 'low') return '低优先级';
  return '普通优先级';
}

function getConversationSignals(item) {
  const signals = [];
  const messages = item.messages || [];
  const lastMessage = messages[messages.length - 1];
  const hasHumanReply = messages.some((msg) => msg.sender === 'human');
  const checklistCount = (item.ai?.checklist || []).length;

  if (hasHumanReply || item.status === '人工已回复') {
    signals.push({ label: '已人工介入', tone: 'normal' });
  }
  if (item.priority === 'high') {
    signals.push({ label: '高优先级', tone: 'danger' });
  }
  if (item.isArchived) {
    signals.push({ label: '已归档', tone: 'normal' });
  }
  if (!item.isRead) {
    signals.push({ label: '未读', tone: 'warning' });
  }
  if (checklistCount >= 4) {
    signals.push({ label: '待补信息多', tone: 'warning' });
  }
  if (lastMessage?.sender === 'customer') {
    signals.push({ label: '客户刚回复', tone: 'normal' });
  }
  if (item.ai?.trace?.mixed) {
    signals.push({ label: '混合需求', tone: 'mixed' });
  }
  if (item.risk) {
    signals.push({ label: '高优先风险', tone: 'danger' });
  }

  return signals.slice(0, 4);
}

function getConversationPriority(item) {
  const messages = item.messages || [];
  const lastMessage = messages[messages.length - 1];
  const checklistCount = (item.ai?.checklist || []).length;
  let score = 0;

  if (item.risk) score += 100;
  if (item.priority === 'high') score += 60;
  if (!item.isRead) score += 50;
  if (item.waitingHuman) score += 80;
  if (item.isArchived) score -= 100;
  if (lastMessage?.sender === 'customer') score += 40;
  if (checklistCount >= 4) score += 20;
  if (item.ai?.trace?.mixed) score += 15;
  if (item.status === '人工已回复') score -= 10;

  return score;
}

function getPendingReason(item) {
  const messages = item.messages || [];
  const lastMessage = messages[messages.length - 1];
  const checklistCount = (item.ai?.checklist || []).length;

  if (item.isArchived) return '已归档，会话暂时收起';
  if (item.status === '本轮已完成') return '本轮已处理完成，等新消息触发';
  if (item.status === '待客户补材料') return '等待客户补齐材料后再推进';
  if (item.risk && item.waitingHuman) return '需人工接手，且存在风险';
  if (item.waitingHuman) return '待人工接手处理';
  if (item.risk) return '存在风险，暂不宜自动承诺';
  if (lastMessage?.sender === 'customer' && checklistCount >= 4) return '客户刚回复，待补关键信息';
  if (lastMessage?.sender === 'customer') return '客户刚回复，建议优先查看';
  if (item.ai?.trace?.mixed) return '混合需求，建议先拆模块';
  if (item.status === '人工已回复') return '已人工介入，等客户补材料';
  return '当前可继续跟进';
}

function getFilteredConversations() {
  const keyword = searchInput.value.trim();
  return state.conversations.filter((item) => {
    const matchesKeyword = !keyword || [item.name, item.channel, item.summary, item.messages[item.messages.length - 1]?.text || '']
      .join(' ')
      .includes(keyword);
    const matchesStatus = state.filters.status === 'all' || (item.status || '') === state.filters.status;
    const matchesChannel = state.filters.channel === 'all' || (item.channel || '') === state.filters.channel;
    return matchesKeyword && matchesStatus && matchesChannel;
  });
}

function renderSidebarStats(items) {
  const waitingHumanCount = items.filter((item) => item.waitingHuman).length;
  const riskCount = items.filter((item) => item.risk).length;
  const mixedCount = items.filter((item) => item.ai?.trace?.mixed).length;
  sidebarStats.innerHTML = [
    { label: '当前结果', value: items.length },
    { label: '待人工', value: waitingHumanCount },
    { label: '风险单', value: riskCount },
    { label: '混合需求', value: mixedCount },
  ].map((item) => `
    <div class="sidebar-stat">
      <div class="sidebar-stat-label">${item.label}</div>
      <div class="sidebar-stat-value">${item.value}</div>
    </div>
  `).join('');
}

function renderConversationList() {
  const filtered = getFilteredConversations();
  renderSidebarStats(filtered);

  const ranked = filtered.sort((a, b) => {
    const diff = getConversationPriority(b) - getConversationPriority(a);
    if (diff !== 0) return diff;

    const aLastTime = a.messages[a.messages.length - 1]?.time || '';
    const bLastTime = b.messages[b.messages.length - 1]?.time || '';
    return bLastTime.localeCompare(aLastTime);
  });

  conversationList.innerHTML = ranked.map((item) => {
    const lastMsg = item.messages[item.messages.length - 1]?.text || '暂无消息';
    const statusTone = getStatusTone(item);
    const statusLabel = getStatusLabel(item);
    const signals = getConversationSignals(item);
    const pendingReason = getPendingReason(item);
    return `
      <div class="conversation-item ${item.id === state.activeConversationId ? 'active' : ''}" data-id="${item.id}">
        <div class="conversation-top">
          <div class="conversation-name">${item.name}</div>
          <div class="conversation-meta">${item.channel}</div>
        </div>
        <div class="conversation-meta">${getPriorityLabel(item.priority)}${item.isArchived ? ' · 已归档' : ''}${item.isRead ? '' : ' · 未读'}</div>
        <div class="conversation-preview">${lastMsg}</div>
        <div class="summary-line">${item.summary || '暂无摘要'}</div>
        <div class="pending-reason">${pendingReason}</div>
        <div class="conversation-bottom">
          <div class="conversation-meta"><span class="status-pill ${statusTone}">${statusLabel}</span>${item.ai?.handoffReason ? ` · ${item.ai.handoffReason}` : ''}</div>
          <div class="conversation-meta">${item.messages[item.messages.length - 1]?.time || '--:--'}</div>
        </div>
        <div class="signals">
          ${signals.map((signal) => `<span class="signal-pill ${signal.tone}">${signal.label}</span>`).join('')}
        </div>
        <div class="badges">
          ${item.waitingHuman ? '<span class="badge warning">待人工</span>' : ''}
          ${item.risk ? '<span class="badge danger">风险</span>' : ''}
          ${item.isArchived ? '<span class="badge muted">已归档</span>' : ''}
          ${!item.isRead ? '<span class="badge success">未读</span>' : ''}
          <span class="badge">${getPriorityLabel(item.priority)}</span>
          ${(item.ai.intentLabels || item.ai.intents || [item.ai.intent]).map((tag) => `<span class="badge">${tag}</span>`).join('')}
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.conversation-item').forEach((el) => {
    el.addEventListener('click', () => {
      switchConversation(el.dataset.id);
    });
  });
}

function renderChatHeader(conversation) {
  chatHeader.innerHTML = `
    <h2>${conversation.name}</h2>
    <p>${conversation.channel} · ${conversation.status || '跟进中'} · ${conversation.summary || '暂无摘要'}</p>
  `;

  prioritySelect.value = conversation.priority || 'normal';
  markReadBtn.textContent = conversation.isRead ? '已读' : '标记已读';
  markReadBtn.disabled = Boolean(conversation.isRead);
  archiveBtn.textContent = conversation.isArchived ? '取消归档' : '归档';
}

function renderChatOverview(conversation) {
  const ai = conversation.ai || {};
  const firstAction = getRecommendedActions(conversation)[0]?.label || '补齐基础信息';
  const items = [
    { label: '状态', value: conversation.status || '跟进中', tone: conversation.waitingHuman ? 'warning' : conversation.risk ? 'danger' : '' },
    { label: '主意图', value: ai.intentLabel || ai.intent || '通用咨询', tone: '' },
    { label: '风险', value: ai.risk || '无', tone: conversation.risk ? 'danger' : '' },
    { label: '待人工', value: conversation.waitingHuman ? '是' : '否', tone: conversation.waitingHuman ? 'warning' : '' },
    { label: '优先级', value: getPriorityLabel(conversation.priority), tone: conversation.priority === 'high' ? 'danger' : '' },
    { label: '已读', value: conversation.isRead ? '是' : '否', tone: conversation.isRead ? '' : 'warning' },
    { label: '当前动作', value: firstAction, tone: conversation.waitingHuman ? 'warning' : conversation.risk ? 'danger' : '' },
  ];

  chatOverviewBar.innerHTML = items.map((item) => `
    <div class="overview-pill ${item.tone}">
      <span class="overview-label">${item.label}</span>
      <span class="overview-value">${item.value}</span>
    </div>
  `).join('');
}

function getStageLabel(msg, prev) {
  if (msg.sender === 'system') return '状态变更';
  if (msg.sender === 'human' && prev?.sender !== 'human') return '人工介入';
  if (msg.sender === 'ai' && prev?.sender === 'customer') return 'AI 建议';
  return '';
}

function renderMessages(conversation) {
  messageList.innerHTML = conversation.messages.map((msg, index, all) => {
    const displayText = msg.sender === 'ai' ? beautifyMessageText(msg.text) : msg.text;
    const prev = all[index - 1];
    const isRepeatedAi = msg.sender === 'ai'
      && prev?.sender === 'ai'
      && beautifyMessageText(prev.text) === displayText;
    const stageLabel = getStageLabel(msg, prev);

    return `
      ${stageLabel ? `<div class="stage-divider"><span>${stageLabel}</span></div>` : ''}
      <div class="message-row ${msg.sender} ${isRepeatedAi ? 'is-duplicate' : ''}">
        <div class="message-bubble ${isRepeatedAi ? 'duplicate-bubble' : ''}">
          <div>${isRepeatedAi ? '重复建议已折叠' : displayText}</div>
          <div class="message-meta">${msg.sender === 'customer' ? '客户' : msg.sender === 'ai' ? 'AI' : msg.sender === 'system' ? '系统' : '人工'} · ${msg.time}</div>
        </div>
      </div>
    `;
  }).join('');
  messageList.scrollTop = messageList.scrollHeight;
}

function getRecommendedActions(conversation) {
  const actions = [];
  const intentLabels = conversation.ai?.intentLabels || [];
  const knowledge = conversation.ai?.knowledge || {};

  if (knowledge.requiredInfo?.length) {
    actions.push({
      label: '按知识库继续追问',
      text: `我先把关键信息收齐，你先补这几项：${knowledge.requiredInfo.slice(0, 3).join('、')}。`,
    });
  }

  if (knowledge.handoffSignals?.length && (conversation.risk || conversation.waitingHuman)) {
    actions.push({
      label: '按风控口径处理',
      text: `这条我先不直接往下承诺，当前更适合先确认：${knowledge.handoffSignals.slice(0, 2).join('；')}。`,
    });
  }

  if (knowledge.faqHighlights?.length) {
    const faqAnswer = knowledge.faqHighlights.find((item) => item.startsWith('答：'))?.replace(/^答：/, '').trim();
    if (faqAnswer) {
      actions.push({ label: '参考 FAQ 回答', text: faqAnswer });
    }
  }

  if (knowledge.caseHighlights?.length) {
    actions.push({
      label: '参考案例处理',
      text: `这类情况更稳的处理方式是：${knowledge.caseHighlights[0]}`,
    });
  }

  if (conversation.risk) {
    actions.push({ label: '先收背景材料', text: '这类需求我这边先不直接承诺，你先把背景、已有材料和目标发我，我先帮你整理成可评估的内容。' });
    actions.push({ label: '避免直接承诺', text: '这条我先帮你梳理需求，但具体承接方式需要进一步确认，你先把材料和目标发我。' });
  }

  if (conversation.waitingHuman) {
    actions.push({ label: '先确认需求范围', text: '这边我先帮你确认一下具体需求范围，你把交付内容、截止时间和现有材料一起发我。' });
    actions.push({ label: '说明人工跟进', text: '这条我这边已经接手跟进了，你先把具体要求和已有材料发我，我整理后给你继续推进。' });
  }

  if (conversation.status === '人工已回复') {
    actions.push({ label: '催回材料', text: '你把现有材料和具体要求发我，我这边接着往下看，别卡在半截。' });
    actions.push({ label: '继续跟进', text: '我这边已经接上了，你把剩下没发的需求、截止时间和材料补齐，我继续帮你推进。' });
  }

  if (conversation.ai?.trace?.mixed) {
    actions.push({ label: '按模块补信息', text: '这条需求是混合的，你先分别把每一部分的具体要求、截止时间和现有材料发我，我这边按块帮你拆。' });
  }

  if (intentLabels.includes('报价咨询')) {
    actions.push({ label: '先不急着报价', text: '价格要结合需求范围和截止时间判断。你先把交付内容、时间要求和现有材料发我，我再给你评估。' });
  }

  if (intentLabels.includes('工期咨询')) {
    actions.push({ label: '先确认截止时间', text: '你先把最晚截止时间、当前完成到哪一步、还有哪些部分没做发我，我先判断能不能排。' });
  }

  if (intentLabels.includes('材料评估')) {
    actions.push({ label: '先看现有材料', text: '你先把现有材料、原稿或附件发我，我先帮你看缺什么，再告诉你下一步怎么补。' });
  }

  if (!actions.length) {
    actions.push({ label: '补齐基础信息', text: '你先把具体需求、截止时间和现有材料发我，我先帮你判断怎么推进。' });
  }

  const deduped = [];
  const seen = new Set();
  for (const action of actions) {
    if (seen.has(action.label) || seen.has(action.text)) continue;
    seen.add(action.label);
    seen.add(action.text);
    deduped.push(action);
  }

  return deduped.slice(0, 4);
}

function renderKnowledgePanels(ai) {
  const knowledge = ai.knowledge || {};
  const metaItems = [
    ['意图文档', knowledge.intentDoc || '未命中'],
    ['回复文档', knowledge.replyDoc || '未命中'],
    ['策略文档', knowledge.policyDoc || '未命中'],
  ];

  knowledgeMeta.innerHTML = metaItems.map(([label, value]) => `
    <div class="kv-item compact">
      <div class="kv-label">${label}</div>
      <div class="kv-value">${value}</div>
    </div>
  `).join('');

  const requiredInfo = knowledge.requiredInfo?.length ? knowledge.requiredInfo : ['当前暂无额外追问建议'];
  knowledgeRequiredInfo.innerHTML = requiredInfo.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const handoffSignals = knowledge.handoffSignals?.length ? knowledge.handoffSignals : ['当前暂无明确转人工信号'];
  knowledgeHandoffSignals.innerHTML = handoffSignals.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const caseDocs = knowledge.caseDocs?.length ? knowledge.caseDocs : ['当前暂无命中案例文档'];
  knowledgeCaseDocs.innerHTML = caseDocs.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const caseHighlights = knowledge.caseHighlights?.length ? knowledge.caseHighlights : ['当前暂无案例处理摘要'];
  knowledgeCaseHighlights.innerHTML = caseHighlights.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const faqDocs = knowledge.faqDocs?.length ? knowledge.faqDocs : ['当前暂无命中 FAQ 文档'];
  knowledgeFaqDocs.innerHTML = faqDocs.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const faqHighlights = knowledge.faqHighlights?.length ? knowledge.faqHighlights : ['当前暂无 FAQ 摘要'];
  knowledgeFaqHighlights.innerHTML = faqHighlights.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');

  const riskGuidance = knowledge.riskGuidance?.length ? knowledge.riskGuidance : ['当前暂无额外保守表达建议'];
  knowledgeRiskGuidance.innerHTML = riskGuidance.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');
}

function renderInspector(conversation) {
  const ai = conversation.ai || {};
  const trace = ai.trace || {};
  const info = [
    ['主意图', ai.intentLabel || ai.intent || '通用咨询'],
    ['意图标签', (ai.intentLabels || ai.intents || [ai.intent || 'general_inquiry']).join(' / ')],
    ['推荐路由', ai.route || 'general-agent'],
    ['风险等级', ai.risk || '无'],
    ['建议转人工', ai.handoff || '否'],
    ['转人工原因', ai.handoffReason || '无'],
    ['会话状态', conversation.status || '跟进中'],
  ];

  aiSummary.innerHTML = info.map(([label, value]) => `
    <div class="kv-item">
      <div class="kv-label">${label}</div>
      <div class="kv-value">${value}</div>
    </div>
  `).join('');

  const checklist = ai.checklist || ['确认具体交付内容', '确认截止时间', '确认现有材料是否齐全'];
  checklistPanel.innerHTML = checklist.map((item) => `<div class="checklist-item">• ${item}</div>`).join('');
  renderKnowledgePanels(ai);

  suggestedReply.textContent = ai.suggestedReply || '你先把具体需求、截止时间和现有材料发我，我先帮你判断怎么推进。';
  internalNote.textContent = ai.internalNote || '内部提示：先补齐需求范围、交付内容、截止时间和现有材料。';
  const actions = getRecommendedActions(conversation);
  const actionTone = conversation.risk ? 'danger' : conversation.waitingHuman ? 'warning' : '';
  recommendedActions.innerHTML = actions.map((action, index) => `<button class="btn quick-action-btn ${actionTone}" data-index="${index}">${action.label}</button>`).join('');
  document.querySelectorAll('.quick-action-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const action = actions[Number(btn.dataset.index)];
      const nextText = action.text;
      const existing = humanReplyInput.value.trim();
      const replaceMode = event.altKey || !existing;
      humanReplyInput.value = replaceMode ? nextText : `${existing}\n\n${nextText}`;

      const active = getActiveConversation();
      if (active) {
        state.humanDrafts[active.id] = humanReplyInput.value;
        state.draftSources[active.id] = `${action.label}（${replaceMode ? '覆盖' : '追加'}）`;
      }

      updateDraftHint();
      clearSuggestedBtn.disabled = getDraftBlocks().length < 2;
      humanReplyInput.focus();
    });
  });
  const traceView = {
    ...trace,
    intents: trace.intentLabels || trace.intents || [],
  };
  tracePanel.textContent = JSON.stringify(traceView, null, 2);
}

function getDraftBlocks() {
  return humanReplyInput.value.trim().split(/\n\s*\n/).filter(Boolean);
}

function updateDraftHint() {
  const text = humanReplyInput.value.trim();
  if (!text) {
    humanDraftHint.textContent = '当前无草稿';
    humanDraftHint.className = 'draft-hint';
    draftSourceHint.textContent = '最近修改：无';
    return;
  }

  const blocks = getDraftBlocks();
  if (blocks.length >= 2) {
    humanDraftHint.textContent = '当前会话草稿已保存 · 已追加建议内容';
    humanDraftHint.className = 'draft-hint appended';
    draftSourceHint.textContent = `最近修改：${state.draftSources[state.activeConversationId] || '手动输入'}`;
    return;
  }

  humanDraftHint.textContent = '当前会话草稿已保存';
  humanDraftHint.className = 'draft-hint saved';
  draftSourceHint.textContent = `最近修改：${state.draftSources[state.activeConversationId] || '手动输入'}`;
}

function updateMessageDraftHint() {
  const text = messageInput.value.trim();
  if (!text) {
    messageDraftHint.textContent = '当前无模拟输入';
    messageDraftHint.className = 'draft-hint';
    messageGuardHint.textContent = '仅用于本地测试，不会真的发给客户。';
    return;
  }

  const looksTooLong = text.length > 120;
  const hasMultipleLines = text.split(/\n/).filter(Boolean).length >= 3;
  messageDraftHint.textContent = '当前会话模拟输入已保存';
  messageDraftHint.className = 'draft-hint saved';
  messageGuardHint.textContent = looksTooLong || hasMultipleLines
    ? '这条模拟消息偏长，发送前建议确认不是误粘贴整段内容。'
    : '仅用于本地测试，不会真的发给客户。';
}

async function applyConversationAction(action, extra = {}) {
  const active = getActiveConversation();
  if (!active) return;
  const data = await api('/api/conversation-action', {
    method: 'POST',
    body: JSON.stringify({ conversationId: active.id, action, ...extra }),
  });
  const idx = state.conversations.findIndex((x) => x.id === data.conversation.id);
  state.conversations[idx] = data.conversation;
  render();
}

function render() {
  if (!state.conversations.length) return;
  const active = getActiveConversation();
  state.activeConversationId = active.id;
  renderConversationList();
  renderChatHeader(active);
  renderChatOverview(active);
  renderMessages(active);
  renderInspector(active);
  messageInput.value = state.messageDrafts[active.id] || messageInput.value || '';
  humanReplyInput.value = state.humanDrafts[active.id] || humanReplyInput.value || '';
  updateMessageDraftHint();
  updateDraftHint();
  clearSuggestedBtn.disabled = getDraftBlocks().length < 2;
}

async function loadConversations() {
  const data = await api('/api/conversations');
  state.conversations = data.conversations;
  if (!state.activeConversationId && state.conversations.length) {
    state.activeConversationId = state.conversations[0].id;
  }
  render();
}

simulateBtn.addEventListener('click', async () => {
  const text = messageInput.value.trim();
  if (!text) return;

  const looksTooLong = text.length > 120;
  const hasMultipleLines = text.split(/\n/).filter(Boolean).length >= 3;
  if (looksTooLong || hasMultipleLines) {
    const confirmed = window.confirm('这条模拟客户消息偏长，可能是误粘贴的大段内容。确认继续模拟发送？');
    if (!confirmed) return;
  }

  const active = getActiveConversation();
  const data = await api('/api/message', {
    method: 'POST',
    body: JSON.stringify({ conversationId: active.id, text }),
  });

  const idx = state.conversations.findIndex((x) => x.id === data.conversation.id);
  state.conversations[idx] = data.conversation;
  state.messageDrafts[active.id] = '';
  messageInput.value = '';
  render();
});

messageInput.addEventListener('input', () => {
  const active = getActiveConversation();
  if (!active) return;
  state.messageDrafts[active.id] = messageInput.value;
  updateMessageDraftHint();
});

takeoverBtn.addEventListener('click', async () => {
  const active = getActiveConversation();
  const reason = window.prompt('填写人工接管原因（可留空）', active.ai?.handoffReason || '人工主动接管');
  if (reason === null) return;

  const data = await api('/api/takeover', {
    method: 'POST',
    body: JSON.stringify({ conversationId: active.id, reason }),
  });
  const idx = state.conversations.findIndex((x) => x.id === data.conversation.id);
  state.conversations[idx] = data.conversation;
  render();
});

markReadBtn.addEventListener('click', async () => {
  await applyConversationAction('mark_read');
});

archiveBtn.addEventListener('click', async () => {
  await applyConversationAction('toggle_archive');
});

prioritySelect.addEventListener('change', async () => {
  await applyConversationAction('set_priority', { priority: prioritySelect.value });
});

waitingMaterialBtn.addEventListener('click', async () => {
  await applyConversationAction('waiting_material');
});

resolveBtn.addEventListener('click', async () => {
  await applyConversationAction('resolve_round');
});

sendHumanReplyBtn.addEventListener('click', async () => {
  const text = humanReplyInput.value.trim();
  if (!text) return;

  const blocks = getDraftBlocks();
  if (blocks.length >= 2) {
    const confirmed = window.confirm('当前草稿包含多段内容，可能混入了建议回复。确认直接发送？');
    if (!confirmed) return;
  }

  const active = getActiveConversation();
  const data = await api('/api/human-reply', {
    method: 'POST',
    body: JSON.stringify({ conversationId: active.id, text }),
  });
  const idx = state.conversations.findIndex((x) => x.id === data.conversation.id);
  state.conversations[idx] = data.conversation;
  state.humanDrafts[active.id] = '';
  state.draftSources[active.id] = '';
  humanReplyInput.value = '';
  render();
});

humanReplyInput.addEventListener('input', () => {
  const active = getActiveConversation();
  if (!active) return;
  state.humanDrafts[active.id] = humanReplyInput.value;
  state.draftSources[active.id] = '手动输入';
  updateDraftHint();
  clearSuggestedBtn.disabled = getDraftBlocks().length < 2;
});

clearSuggestedBtn.addEventListener('click', () => {
  const blocks = getDraftBlocks();
  if (blocks.length < 2) return;

  humanReplyInput.value = blocks[0];
  const active = getActiveConversation();
  if (active) {
    state.humanDrafts[active.id] = humanReplyInput.value;
    state.draftSources[active.id] = '清空追加建议';
  }
  updateDraftHint();
  clearSuggestedBtn.disabled = true;
  humanReplyInput.focus();
});

replaceReplyBtn.addEventListener('click', () => {
  const nextText = getActiveConversation().ai.suggestedReply;
  humanReplyInput.value = nextText;

  const active = getActiveConversation();
  if (active) {
    state.humanDrafts[active.id] = humanReplyInput.value;
    state.draftSources[active.id] = '建议回复（覆盖）';
  }

  updateDraftHint();
  clearSuggestedBtn.disabled = true;
  humanReplyInput.focus();
});

useReplyBtn.addEventListener('click', () => {
  const nextText = getActiveConversation().ai.suggestedReply;
  const existing = humanReplyInput.value.trim();
  humanReplyInput.value = existing ? `${existing}\n\n${nextText}` : nextText;

  const active = getActiveConversation();
  if (active) {
    state.humanDrafts[active.id] = humanReplyInput.value;
    state.draftSources[active.id] = '建议回复（追加）';
  }

  updateDraftHint();
  clearSuggestedBtn.disabled = getDraftBlocks().length < 2;
  humanReplyInput.focus();
});

searchInput.addEventListener('input', renderConversationList);
statusFilter.addEventListener('change', () => {
  state.filters.status = statusFilter.value;
  renderConversationList();
});
channelFilter.addEventListener('change', () => {
  state.filters.channel = channelFilter.value;
  renderConversationList();
});

createConversationBtn.addEventListener('click', async () => {
  const name = newConversationName.value.trim();
  const channel = newConversationChannel.value.trim();
  const firstMessage = newConversationMessage.value.trim();

  if (!name) {
    window.alert('先填客户名。');
    return;
  }

  if (!firstMessage) {
    window.alert('先填首条客户消息。');
    return;
  }

  const data = await api('/api/conversations', {
    method: 'POST',
    body: JSON.stringify({ name, channel, text: firstMessage }),
  });

  state.conversations.unshift(data.conversation);
  state.activeConversationId = data.conversation.id;
  newConversationName.value = '';
  newConversationMessage.value = '';
  messageInput.value = '';
  humanReplyInput.value = '';
  render();
});

loadConversations().catch((err) => {
  chatHeader.innerHTML = `<h2>加载失败</h2><p>${err.message}</p>`;
});
