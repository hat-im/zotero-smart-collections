import { assert } from "chai";
import {
  addCollection,
  addItem,
  plugin,
  titlesIn,
  titleRule,
  waitFor,
} from "./helpers";

describe("smart collection membership", function () {
  async function smartCollection(word: string, limit: object | null = null) {
    const collection = await addCollection(word);
    const { libraryID, key } = collection;
    const conditions = [titleRule(word)];
    plugin().saveDefinition({ libraryID, key, conditions, limit });
    await plugin().refreshNow();
    return collection;
  }

  async function settlesOn(collection: Zotero.Collection, titles: string[]) {
    await waitFor(
      async () => String(await titlesIn(collection)) === String(titles),
    );
    assert.deepEqual(await titlesIn(collection), titles);
  }

  it("should hold only the matching items", async function () {
    await addItem("alpha one");
    await addItem("unrelated");
    await settlesOn(await smartCollection("alpha"), ["alpha one"]);
  });

  it("should keep the first items by the chosen order", async function () {
    await addItem("bravo old", "2001-01-01");
    await addItem("bravo new", "2020-01-01");
    await addItem("bravo undated");
    const limit = { count: 1, order: "publishedOldest" };
    await settlesOn(await smartCollection("bravo", limit), ["bravo old"]);
  });

  it("should follow later changes to items", async function () {
    const collection = await smartCollection("charlie");
    const item = await addItem("charlie");
    await settlesOn(collection, ["charlie"]);
    item.setField("title", "renamed");
    await item.saveTx();
    await settlesOn(collection, []);
  });

  it("should remove an item added by hand", async function () {
    const collection = await smartCollection("delta");
    const item = await addItem("stray");
    item.addToCollection(collection.id);
    await item.saveTx();
    await settlesOn(collection, []);
  });

  it("should hold the parent of a matching note", async function () {
    const parent = await addItem("parent");
    const note = new Zotero.Item("note");
    note.parentID = parent.id;
    note.setNote("echo");
    await note.saveTx();
    const collection = await addCollection("notes");
    const { libraryID, key } = collection;
    const conditions = [
      { condition: "note", operator: "contains", value: "echo" },
    ];
    plugin().saveDefinition({ libraryID, key, conditions, limit: null });
    await plugin().refreshNow();
    await settlesOn(collection, ["parent"]);
  });
});
