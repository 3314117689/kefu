const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasPendingReasonHelper: app.includes('function getPendingReason(item)'),
  hasRiskHumanReason: app.includes("'需人工接手，且存在风险'"),
  hasCustomerReplyReason: app.includes("'客户刚回复，待补关键信息'"),
  rendersPendingReason: app.includes('class="pending-reason"'),
  hasPendingReasonStyle: css.includes('.pending-reason'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
