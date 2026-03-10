const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  clearsSourceOnSwitchWithoutDraft: app.includes("if (!state.humanDrafts[nextId]) {") && app.includes("state.draftSources[nextId] = '';") ,
  clearsSourceAfterSend: app.includes("state.draftSources[active.id] = '';") ,
  removedUnusedSetDraftSource: !app.includes('function setDraftSource(label)'),
  keepsSwitchRenderFlow: app.includes('humanReplyInput.value = state.humanDrafts[nextId] || \'\';') && app.includes('render();'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
