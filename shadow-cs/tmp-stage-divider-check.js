const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasStageHelper: app.includes('function getStageLabel(msg, prev)'),
  hasAiStage: app.includes("if (msg.sender === 'ai' && prev?.sender === 'customer') return 'AI 建议';"),
  hasSystemStage: app.includes("if (msg.sender === 'system') return '状态变更';"),
  rendersStageDivider: app.includes('class="stage-divider"'),
  hasStageStyles: css.includes('.stage-divider') && css.includes('.stage-divider::before'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
