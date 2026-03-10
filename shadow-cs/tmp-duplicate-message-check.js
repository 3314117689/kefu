const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasDuplicateLogic: app.includes('const isRepeatedAi = msg.sender === \'ai\'') && app.includes('prev?.sender === \'ai\''),
  hasCollapsedCopy: app.includes('重复建议已折叠'),
  hasDuplicateClass: app.includes("is-duplicate") && app.includes("duplicate-bubble"),
  hasDuplicateStyle: css.includes('.message-row.is-duplicate .duplicate-bubble'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
