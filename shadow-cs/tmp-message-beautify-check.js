const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasIntentTextMap: app.includes('const intentTextMap = {') && app.includes("design_support: '设计支持'"),
  hasBeautifyHelper: app.includes('function beautifyMessageText(text)'),
  beautifiesAIMessageOnly: app.includes("const displayText = msg.sender === 'ai' ? beautifyMessageText(msg.text) : msg.text;"),
  coversRevisionAndDeadline: app.includes("revision_request: '修改需求'") && app.includes("deadline: '工期咨询'"),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
