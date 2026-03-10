const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasDraftHintNode: html.includes('id="humanDraftHint"'),
  hasDraftHintUpdater: app.includes('function updateDraftHint()') && app.includes("'当前无草稿'"),
  hasAppendedHint: app.includes("'当前会话草稿已保存 · 已追加建议内容'"),
  inputUpdatesHint: app.includes('updateDraftHint();'),
  hasDraftHintStyles: css.includes('.draft-hint') && css.includes('.draft-hint.appended'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
