const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasDraftSourceNode: html.includes('id="draftSourceHint"'),
  hasDraftSourceState: app.includes('draftSources: {}'),
  hasSetDraftSourceOrWrites: app.includes("state.draftSources[active.id] = '手动输入';") && app.includes("state.draftSources[active.id] = '建议回复（覆盖）';"),
  quickActionWritesSource: app.includes("state.draftSources[active.id] = `${action.label}（${replaceMode ? '覆盖' : '追加'}）`;"),
  hasDraftSourceStyle: css.includes('.draft-source-hint'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
