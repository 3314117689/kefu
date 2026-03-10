const { loadStore, saveStore } = require('./web/data-store');

async function main() {
  const store = await loadStore();
  const before = store.conversations.length;
  store.conversations = store.conversations.filter((item) => !String(item.id).startsWith('conv_store_check_'));
  await saveStore(store);
  const after = (await loadStore()).conversations.length;
  console.log(JSON.stringify({ ok: true, before, after }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
