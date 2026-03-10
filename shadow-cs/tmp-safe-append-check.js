const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  quickActionAppends: app.includes("humanReplyInput.value = existing ? `${existing}\\n\\n${nextText}` : nextText;") && app.includes('const nextText = actions[Number(btn.dataset.index)].text;'),
  useReplyAppends: app.includes("const nextText = getActiveConversation().ai.suggestedReply;") && app.includes("humanReplyInput.value = existing ? `${existing}\\n\\n${nextText}` : nextText;"),
  updatesDraftAfterAppend: app.includes('state.humanDrafts[active.id] = humanReplyInput.value;'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
