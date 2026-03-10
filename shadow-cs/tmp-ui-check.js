const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const html = fs.readFileSync('./web/index.html', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasRecommendedActionsContainer: html.includes('id="recommendedActions"'),
  hasQuickActionLogic: app.includes('function getRecommendedActions(conversation)') && app.includes('quick-action-btn'),
  hasQuickActionStyles: css.includes('.recommended-actions') && css.includes('.quick-action-btn'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
