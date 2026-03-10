const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasDraftBlocksHelper: app.includes('function getDraftBlocks()'),
  hintUsesDraftBlocks: app.includes('const blocks = getDraftBlocks();'),
  sendChecksMultiBlock: app.includes('if (blocks.length >= 2) {') && app.includes('window.confirm('),
  hasConfirmCopy: app.includes('当前草稿包含多段内容，可能混入了建议回复。确认直接发送？'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
