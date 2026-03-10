const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasStatusAwareActions: app.includes("conversation.status === '人工已回复'") && app.includes('conversation.waitingHuman') && app.includes('conversation.risk'),
  hasMaterialAction: app.includes("intentLabels.includes('材料评估')"),
  hasActionDedup: app.includes('const deduped = []') && app.includes('return deduped.slice(0, 4);'),
  hasActionToneStyles: css.includes('.quick-action-btn.warning') && css.includes('.quick-action-btn.danger'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
