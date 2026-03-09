const HIGH_RISK_PATTERNS = [
  /代写/,
  /包过/,
  /保过/,
  /全包/,
  /帮我全做/,
  /查重/,
  /保答辩/,
];

const INTENT_RULES = [
  { type: 'design_support', patterns: [/图/, /设计/, /排版/, /海报/, /PPT/i] },
  { type: 'coding_support', patterns: [/程序/, /代码/, /python/i, /java/i, /web/i, /脚本/] },
  { type: 'academic_support', patterns: [/论文/, /课题/, /开题/, /文献/, /润色/, /选题/, /报告/] },
  { type: 'pricing', patterns: [/多少钱/, /价格/, /报价/, /费用/, /怎么收费/] },
  { type: 'deadline', patterns: [/多久/, /什么时候/, /截止/, /加急/, /几天/] },
];

function detectRisks(text = '') {
  const hits = HIGH_RISK_PATTERNS.filter((rule) => rule.test(text)).map((rule) => rule.toString());
  return {
    isHighRisk: hits.length > 0,
    hits,
  };
}

function detectIntent(text = '') {
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      return rule.type;
    }
  }
  return 'general_inquiry';
}

function shouldHandoff({ risk, confidence, intent }) {
  if (risk?.isHighRisk) return true;
  if (confidence < 0.55) return true;
  if (intent === 'general_inquiry') return false;
  return false;
}

module.exports = {
  detectRisks,
  detectIntent,
  shouldHandoff,
};
