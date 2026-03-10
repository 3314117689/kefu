const fs = require('fs');
const html = fs.readFileSync('./web/index.html', 'utf8');
const app = fs.readFileSync('./web/app.js', 'utf8');
const css = fs.readFileSync('./web/styles.css', 'utf8');

const checks = {
  hasOverviewContainer: html.includes('id="chatOverviewBar"'),
  hasOverviewRenderer: app.includes('function renderChatOverview(conversation)') && app.includes('chatOverviewBar.innerHTML'),
  renderCallsOverview: app.includes('renderChatOverview(active);'),
  hasOverviewStyles: css.includes('.chat-overview-bar') && css.includes('.overview-pill'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
