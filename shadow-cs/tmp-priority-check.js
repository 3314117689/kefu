const fs = require('fs');
const app = fs.readFileSync('./web/app.js', 'utf8');

const checks = {
  hasPriorityHelper: app.includes('function getConversationPriority(item)'),
  usesRiskPriority: app.includes('if (item.risk) score += 100;'),
  usesWaitingHumanPriority: app.includes('if (item.waitingHuman) score += 80;'),
  usesCustomerRecentPriority: app.includes("if (lastMessage?.sender === 'customer') score += 40;"),
  usesSortFallback: app.includes('return bLastTime.localeCompare(aLastTime);'),
};

console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((v) => !v)) process.exit(1);
