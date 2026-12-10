import { config } from "../../package.json";
import { findDefinition, saveDefinition, Condition } from "./definitions";
import { readLimit, showLimit } from "./limitControls";
import { refreshNow } from "./refresher";
import { selfReferenceError } from "./validation";

export { openEditor };

interface Target {
  libraryID: number;
  collection?: Zotero.Collection;
  parentKey?: string;
}

function openEditor(opener: Window, target: Target) {
  const io: any = {
    onLoad: (win: any) => void setUp(win, target),
  };
  io.wrappedJSObject = io;
  (opener as any).openDialog(
    `chrome://${config.addonRef}/content/editor.xhtml`,
    "",
    "chrome,centerscreen,resizable",
    io,
  );
}

function setUp(win: any, target: Target) {
  const doc = win.document;
  const { libraryID, collection } = target;
  const definition = collection && findDefinition(libraryID, collection.key);
  const builder = doc.querySelector("zoterosearch");
  builder.search = createSearch(libraryID, definition?.conditions);
  for (const type of ["input", "command"]) {
    builder.addEventListener(type, () => builder.updateSearch());
  }
  doc.getElementById("name").value = collection?.name ?? "";
  showLimit(doc, definition?.limit ?? null);
  doc.addEventListener("dialogaccept", (event: Event) => {
    event.preventDefault();
    void accept(win, target);
  });
}

function createSearch(libraryID: number, conditions?: Condition[]) {
  const search = Object.assign(new Zotero.Search(), { libraryID });
  if (conditions) {
    search.fromJSON({ conditions } as any);
  } else {
    search.addCondition("resultLevel", "item" as any);
    search.addCondition("title", "contains", "");
  }
  return search;
}

async function accept(win: any, target: Target) {
  const doc = win.document;
  const builder = doc.querySelector("zoterosearch");
  builder.updateSearch();
  const conditions = builder.search.toJSON().conditions as Condition[];
  const name = doc.getElementById("name").value.trim();
  const error = !name
    ? "smartcollections-error-name"
    : selfReferenceError(conditions, target.collection?.key);
  if (error) {
    Zotero.alert(win, config.addonName, await doc.l10n.formatValue(error));
    return;
  }
  const collection = await saveCollection(target, name);
  const { libraryID, key } = collection;
  saveDefinition({ libraryID, key, conditions, limit: readLimit(doc) });
  win.close();
  await refreshNow();
}

async function saveCollection(target: Target, name: string) {
  const collection =
    target.collection ??
    Object.assign(new Zotero.Collection(), { libraryID: target.libraryID });
  if (!target.collection) {
    if (target.parentKey) {
      collection.parentKey = target.parentKey;
    }
  }
  collection.name = name;
  await collection.saveTx();
  return collection;
}
