const { runRewriter } = require('./src/agents/rewriter');

const cases = [
  {
    name: 'academic',
    input: '先说一下你的专业、题目方向、截止时间，以及目前已有的材料。我先帮你判断适合怎么往下推进。',
    meta: { intentType: 'academic_support', needsHumanReview: false, isHighRisk: false },
  },
  {
    name: 'handoff',
    input: '你先把具体要求和最晚时间发我，我先给你判断。 这条我建议进入人工复核。',
    meta: { intentType: 'deadline', needsHumanReview: true, isHighRisk: false },
  },
  {
    name: 'risk',
    input: '你先把具体背景、已有材料和目标发我，我先帮你整理成可评估的需求，再看怎么继续。',
    meta: { intentType: 'general_inquiry', needsHumanReview: true, isHighRisk: true },
  },
];

for (const item of cases) {
  const result = runRewriter(item.input, item.meta);
  console.log(`--- ${item.name} ---`);
  console.log(result.reply);
}
