const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasClearButton: html.includes('id="clearSuggestedBtn"'),
  cachesClearButton: app.includes("const clearSuggestedBtn = document.getElementById('clearSuggestedBtn');"),
  disablesWhenSingleBlock: app.includes('clearSuggestedBtn.disabled = getDraftBlocks().length < 2;'),
  keepsFirstBlockOnly: app.includes('humanReplyInput.value = blocks[0];'),
  updatesHintAfterClear: app.includes('updateDraftHint();'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
