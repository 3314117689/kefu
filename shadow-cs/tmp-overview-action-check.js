const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  usesFirstRecommendedAction: app.includes("const firstAction = getRecommendedActions(conversation)[0]?.label || '补齐基础信息';"),
  rendersCurrentActionPill: app.includes("{ label: '当前动作', value: firstAction"),
  overviewStillUsesStatus: app.includes("{ label: '状态', value: conversation.status || '跟进中'"),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
