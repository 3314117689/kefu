const { loadStore, saveStore, dbFile } = require('./web/data-store');

async function main() {
  const store = await loadStore();
  const nextId = `conv_store_check_${Date.now()}`;
  store.conversations.unshift({
    id: nextId,
    name: '存储测试',
    channel: '本地',
    status: '新线索',
    waitingHuman: false,
    risk: false,
    summary: 'SQLite 写入测试',
    ai: {
      intent: 'general_inquiry',
      intentLabel: '通用咨询',
      intents: ['general_inquiry'],
      intentLabels: ['通用咨询'],
      route: 'general-agent',
      risk: '无',
      handoff: '否',
      suggestedReply: '测试回复',
      rawSuggestedReply: '测试回复',
      checklist: [],
      internalNote: '',
      handoffReason: '无需人工',
      trace: {
        route: ['test'],
        confidence: 1,
        notes: 'store check',
        riskHits: [],
        mixed: false,
        intents: ['general_inquiry'],
        intentLabels: ['通用咨询'],
      },
    },
    messages: [
      { sender: 'customer', text: '测试', time: '00:00' },
    ],
  });

  await saveStore(store);
  const reloaded = await loadStore();
  const found = reloaded.conversations.find((item) => item.id === nextId);
  if (!found) {
    throw new Error('failed to persist test conversation');
  }
  console.log(JSON.stringify({ ok: true, dbFile, savedId: nextId, total: reloaded.conversations.length }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
