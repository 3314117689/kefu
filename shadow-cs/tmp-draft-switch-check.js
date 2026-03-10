const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasHumanDraftState: app.includes('humanDrafts: {}'),
  hasSwitchConversation: app.includes('function switchConversation(nextId)') && app.includes('state.humanDrafts[currentId] = humanReplyInput.value;'),
  clearsSimulatedInput: app.includes("messageInput.value = '';"),
  restoresDraftByConversation: app.includes("humanReplyInput.value = state.humanDrafts[nextId] || '';"),
  persistsDraftOnInput: app.includes("humanReplyInput.addEventListener('input'"),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
