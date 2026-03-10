const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasActionModeTip: html.includes('Alt') && html.includes('直接覆盖'),
  quickActionUsesAltKey: app.includes('event.altKey || !existing ? nextText'),
  quickActionUpdatesHint: app.includes('updateDraftHint();') && app.includes('clearSuggestedBtn.disabled = getDraftBlocks().length < 2;'),
  hasActionModeTipStyle: css.includes('.action-mode-tip'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
