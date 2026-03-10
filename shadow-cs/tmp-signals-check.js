const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasSignalHelper: app.includes('function getConversationSignals(item)'),
  hasSignalRender: app.includes('class="signals"') && app.includes('signal-pill'),
  hasCustomerRecentSignal: app.includes("'客户刚回复'"),
  hasStyles: css.includes('.signals') && css.includes('.signal-pill.danger') && css.includes('.signal-pill.mixed'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
