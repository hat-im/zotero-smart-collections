import { assert } from "chai";
import {
  addCollection,
  addItem,
  plugin,
  titleRule,
  titlesIn,
  waitFor,
} from "./helpers";

describe("smart collection interface", function () {
  let libraryID: number;

  before(function () {
    libraryID = Zotero.Libraries.userLibraryID;
  });

  async function openedEditor(collection?: Zotero.Collection): Promise<any> {
    plugin().openEditor(Zotero.getMainWindow(), { libraryID, collection });
    let dialog: any;
    await waitFor(() => {
      dialog = Services.wm.getMostRecentWindow("" as any);
      return dialog?.document.querySelector("zoterosearchcondition");
    });
    return dialog;
  }

  it("should create a collection from the editor", async function () {
    await addItem("foxtrot");
    const dialog = await openedEditor();
    const doc = dialog.document;
    doc.getElementById("name").value = "From editor";
    const value = doc.querySelector("zoterosearchcondition #valuefield");
    value.value = "foxtrot";
    value.dispatchEvent(new dialog.Event("input", { bubbles: true }));
    doc.querySelector("dialog").acceptDialog();
    let collection: Zotero.Collection | undefined;
    await waitFor(() => {
      collection = Zotero.Collections.getByLibrary(libraryID).find(
        (other) => other.name === "From editor",
      );
      return collection;
    });
    await waitFor(async () => (await titlesIn(collection!)).length);
    assert.deepEqual(await titlesIn(collection!), ["foxtrot"]);
    assert.isNull(plugin().findDefinition(libraryID, collection!.key).limit);
  });

  it("should reopen saved rules and limit for editing", async function () {
    const collection = await addCollection("golf");
    const { key } = collection;
    const conditions = [titleRule("golf")];
    const limit = { count: 7, order: "title" };
    plugin().saveDefinition({ libraryID, key, conditions, limit });
    const dialog = await openedEditor(collection);
    const doc = dialog.document;
    assert.equal(doc.getElementById("name").value, "golf");
    assert.equal(doc.getElementById("limit-count").value, "7");
    assert.equal(doc.getElementById("limit-order").value, "title");
    assert.equal(
      doc.querySelector("zoterosearchcondition #valuefield").value,
      "golf",
    );
    dialog.close();
  });

  it("should offer a new smart collection on the library", async function () {
    const win = Zotero.getMainWindow() as any;
    await win.ZoteroPane.collectionsView.selectLibrary(libraryID);
    await win.ZoteroPane.buildCollectionContextMenu();
    const menu = win.document.getElementById("zotero-collectionmenu");
    menu.openPopupAtScreen(0, 0, true);
    const visible = (id: string) =>
      menu.querySelector(`[data-l10n-id="${id}"]`)?.hidden === false;
    await waitFor(() => visible("smartcollections-menu-new"));
    assert.isFalse(visible("smartcollections-menu-edit"));
    menu.hidePopup();
  });
});
