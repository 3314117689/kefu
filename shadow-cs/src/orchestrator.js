const { runIntentRouter } = require('./agents/intent-router');
const { runAcademicSupport } = require('./agents/academic-support');
const { runDesignSupport } = require('./agents/design-support');
const { runCodingSupport } = require('./agents/coding-support');
const { runRiskControl } = require('./agents/risk-control');
const { runHandoff } = require('./agents/handoff');
const { runRewriter } = require('./agents/rewriter');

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

function selectDomainAgent(intent) {
  switch (intent) {
    case 'academic_support':
      return runAcademicSupport;
    case 'design_support':
      return runDesignSupport;
    case 'coding_support':
      return runCodingSupport;
    case 'pricing':
      return () => ({ agent: 'pricing-agent', reply: '价格要看具体需求。你先把专业方向、交付内容、截止时间和现有材料发我，我先帮你判断工作量。' });
    case 'deadline':
      return () => ({ agent: 'deadline-agent', reply: '时间能不能接，要先看需求复杂度和截止节点。你把具体要求和最晚时间发我，我先给你判断。' });
    case 'revision_request':
      return () => ({ agent: 'revision-agent', reply: '修改这类需求可以先看原稿和你要改的点。你把当前版本、具体修改意见和截止时间发我，我先帮你评估工作量。' });
    case 'material_check':
      return () => ({ agent: 'material-check-agent', reply: '可以先帮你做材料初看。你把现有资料、目标和卡住的点发我，我先判断缺什么、下一步该怎么补。' });
    default:
      return () => ({ agent: 'general-agent', reply: '你先把具体需求发我，我先帮你判断属于哪一类，再往下拆。' });
  }
}

function handleMessage({ conversation, message }) {
  const route = runIntentRouter(message);
  const risk = runRiskControl(message);
  const domainAgent = selectDomainAgent(route.intent);
  const domainResult = domainAgent(message);
  const handoff = runHandoff({ risk, confidence: route.confidence, intents: route.intents });

  let finalReply = domainResult.reply;

  if (route.isMixed) {
    finalReply = `我先看了一下，这条需求里同时有 ${route.intents.map(formatIntentLabel).join('、')}。你先把专业方向、交付内容、截止时间和现有材料一起发我，我帮你按块拆开，再给你判断怎么推进。`;
  }

  if (risk.isHighRisk) {
    finalReply = '这类需求我先不直接给承诺。你先把具体背景、已有材料和目标发我，我先帮你整理成可评估的需求，再看怎么继续。';
  } else if (risk.riskLevel === 'medium') {
    finalReply += ' 这条我会建议先谨慎评估，再决定怎么接。';
  }

  if (handoff.handoff) {
    finalReply += ' 这条我建议进入人工复核。';
  }

  const rewritten = runRewriter(finalReply, {
    intentType: route.intent,
    needsHumanReview: handoff.handoff,
    isHighRisk: risk.isHighRisk,
    riskLevel: risk.riskLevel,
    isMixed: route.isMixed,
  });

  return {
    conversation: {
      ...conversation,
      intentType: route.intent,
      intentTags: route.intents,
      status: handoff.handoff ? 'pending_human' : 'in_progress',
      riskFlags: risk.hits,
      riskLevel: risk.riskLevel,
      lastMessageAt: message.timestamp,
    },
    message: {
      ...message,
      intentSnapshot: route.intent,
      handledByAgent: domainResult.agent,
      confidence: route.confidence,
      needsHumanReview: handoff.handoff,
    },
    trace: {
      route,
      risk,
      domainResult,
      handoff,
      rewritten,
    },
    reply: rewritten.reply,
    replyDraft: rewritten.customerReply,
    internalNote: rewritten.internalNote,
    checklist: rewritten.checklist,
  };
}

module.exports = {
  handleMessage,
};
