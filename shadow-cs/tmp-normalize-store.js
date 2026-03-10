const { loadStore, saveStore } = require('./web/data-store');

async function main() {
  const store = await loadStore();
  await saveStore(store);
  const reloaded = await loadStore();
  const summary = reloaded.conversations.map((item) => ({
    id: item.id,
    status: item.status,
    intents: item.ai?.intents,
    checklistCount: item.ai?.checklist?.length || 0,
    messageCount: item.messages?.length || 0,
  }));
  console.log(JSON.stringify({ ok: true, total: reloaded.conversations.length, summary }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
