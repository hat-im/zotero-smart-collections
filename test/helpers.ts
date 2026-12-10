import { config } from "../package.json";

export { addItem, addCollection, plugin, titlesIn, titleRule, waitFor };

function plugin() {
  return (Zotero as any)[config.addonInstance].api;
}

async function addItem(title: string, date = "") {
  const item = new Zotero.Item("journalArticle");
  item.setField("title", title);
  item.setField("date", date);
  await item.saveTx();
  return item;
}

async function addCollection(name: string) {
  const collection = new Zotero.Collection();
  collection.name = name;
  await collection.saveTx();
  return collection;
}

function titleRule(value: string) {
  return { condition: "title", operator: "contains", value };
}

async function titlesIn(collection: Zotero.Collection) {
  await collection.loadDataType("childItems");
  return collection
    .getChildItems(false)
    .map((item) => item.getField("title") as string)
    .sort();
}

async function waitFor(check: () => unknown) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await check()) {
      return;
    }
    await Zotero.Promise.delay(100);
  }
  throw new Error("Timed out");
}
