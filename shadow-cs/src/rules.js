const HIGH_RISK_PATTERNS = [
  { level: 'high', pattern: /代写/ },
  { level: 'high', pattern: /包过/ },
  { level: 'high', pattern: /保过/ },
  { level: 'high', pattern: /全包/ },
  { level: 'high', pattern: /帮我全做/ },
  { level: 'high', pattern: /保答辩/ },
  { level: 'medium', pattern: /查重/ },
  { level: 'medium', pattern: /降重/ },
  { level: 'medium', pattern: /润一下/ },
  { level: 'low', pattern: /急/ },
  { level: 'low', pattern: /加急/ },
];

const INTENT_RULES = [
  { type: 'design_support', patterns: [/图/, /设计/, /排版/, /海报/, /PPT/i, /结构图/, /示意图/] },
  { type: 'coding_support', patterns: [/程序/, /代码/, /python/i, /java/i, /web/i, /脚本/, /开发/] },
  { type: 'academic_support', patterns: [/论文/, /课题/, /开题/, /文献/, /润色/, /选题/, /报告/, /答辩/] },
  { type: 'pricing', patterns: [/多少钱/, /价格/, /报价/, /费用/, /怎么收费/] },
  { type: 'deadline', patterns: [/多久/, /什么时候/, /截止/, /加急/, /几天/, /三天/, /一周/] },
];

function detectRisks(text = '') {
  const matches = HIGH_RISK_PATTERNS.filter((rule) => rule.pattern.test(text));
  const hits = matches.map((rule) => rule.pattern.toString());
  const levels = matches.map((rule) => rule.level);
  const riskLevel = levels.includes('high') ? 'high' : levels.includes('medium') ? 'medium' : levels.includes('low') ? 'low' : 'none';
  return {
    isHighRisk: riskLevel === 'high',
    riskLevel,
    hits,
  };
}

function detectIntent(text = '') {
  const matchedTypes = [];
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      matchedTypes.push(rule.type);
    }
  }

  const uniqueTypes = [...new Set(matchedTypes)];
  const primaryIntent = uniqueTypes[0] || 'general_inquiry';
  const isMixed = uniqueTypes.length > 1;

  return {
    primaryIntent,
    intents: uniqueTypes.length ? uniqueTypes : ['general_inquiry'],
    isMixed,
  };
}

function shouldHandoff({ risk, confidence, intents }) {
  if (risk?.isHighRisk) return true;
  if (confidence < 0.55) return true;
  if ((intents || []).includes('pricing') && (intents || []).includes('academic_support')) return true;
  return false;
}

module.exports = {
  detectRisks,
  detectIntent,
  shouldHandoff,
};
