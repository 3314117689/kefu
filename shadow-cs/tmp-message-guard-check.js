const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasMessageHints: html.includes('id="messageDraftHint"') && html.includes('id="messageGuardHint"'),
  hasMessageDraftState: app.includes('messageDrafts: {}'),
  restoresMessageDraftOnSwitch: app.includes("state.messageDrafts[currentId] = messageInput.value;") && app.includes("messageInput.value = state.messageDrafts[nextId] || '';"),
  hasLongMessageConfirm: app.includes('这条模拟客户消息偏长，可能是误粘贴的大段内容。确认继续模拟发送？'),
  tracksMessageInput: app.includes("messageInput.addEventListener('input'"),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
