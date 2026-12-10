import type { Definition } from "./definitions";
import { applyLimit } from "./ranking";

export { isWriting, syncCollection };

let writing = false;

function isWriting() {
  return writing;
}

async function wantedItems({ libraryID, conditions, limit }: Definition) {
  const search = Object.assign(new Zotero.Search(), { libraryID });
  search.fromJSON({ conditions } as any);
  const found = await Zotero.Items.getAsync(await search.search());
  const topLevel = new Set(found.map((item) => item.topLevelItem));
  const items = [...topLevel].filter(
    (item) => !item.deleted && !item.isAnnotation(),
  );
  await Zotero.Items.loadDataTypes(items);
  return applyLimit(items, limit);
}

async function syncCollection(definition: Definition) {
  const collection = editableCollection(definition);
  if (!collection) {
    return false;
  }
  await collection.loadDataType("childItems");
  const wanted = new Set(
    (await wantedItems(definition)).map((item) => item.id),
  );
  const current = new Set(collection.getChildItems(true));
  const added = [...wanted].filter((id) => !current.has(id));
  const removed = [...current].filter((id) => !wanted.has(id));
  if (!added.length && !removed.length) {
    return false;
  }
  await replaceItems(collection, added, removed);
  return true;
}

async function replaceItems(
  collection: Zotero.Collection,
  added: number[],
  removed: number[],
) {
  await Zotero.DB.executeTransaction(async () => {
    writing = true;
    await collection.addItems(added);
    await collection.removeItems(removed);
  }).finally(() => (writing = false));
}

function editableCollection({ libraryID, key }: Definition) {
  if (!Zotero.Libraries.exists(libraryID)) {
    return null;
  }
  const collection = Zotero.Collections.getByLibraryAndKey(libraryID, key);
  const library = Zotero.Libraries.get(libraryID);
  if (!collection || collection.deleted || !library || !library.editable) {
    return null;
  }
  return collection;
}
