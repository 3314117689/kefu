const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasReplaceButton: html.includes('id="replaceReplyBtn"') && html.includes('覆盖填入'),
  hasAppendButton: html.includes('id="useReplyBtn"') && html.includes('追加填入'),
  hasReplaceHandler: app.includes("replaceReplyBtn.addEventListener('click'"),
  replaceOverwrites: app.includes('humanReplyInput.value = nextText;'),
  hasReplyModeLayout: css.includes('.reply-mode-actions'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
