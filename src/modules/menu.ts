import { config } from "../../package.json";
import { findDefinition, removeDefinition } from "./definitions";
import { openEditor } from "./editor";

export { registerMenus, unregisterMenus };

const MENU_ID = `${config.addonRef}-collection-menu`;

type Row = any;

interface Entry {
  l10nID: string;
  appliesTo: (row: Row) => boolean;
  run: (row: Row, win: Window) => void;
}

const ENTRIES: Entry[] = [
  {
    l10nID: "smartcollections-menu-new",
    appliesTo: (row) => row.isLibrary() || row.isCollection(),
    run: (row, win) =>
      openEditor(win, {
        libraryID: row.ref.libraryID,
        parentKey: row.isCollection() ? row.ref.key : undefined,
      }),
  },
  {
    l10nID: "smartcollections-menu-edit",
    appliesTo: isSmart,
    run: (row, win) =>
      openEditor(win, {
        libraryID: row.ref.libraryID,
        collection: row.ref,
      }),
  },
  {
    l10nID: "smartcollections-menu-stop",
    appliesTo: isSmart,
    run: (row) => removeDefinition(row.ref.libraryID, row.ref.key),
  },
];

function isSmart(row: Row) {
  return row.isCollection() && !!findDefinition(row.ref.libraryID, row.ref.key);
}

function selectedRow(context: any): Row | undefined {
  const rows = context.collectionTreeRows;
  return rows?.length === 1 && rows[0].editable ? rows[0] : undefined;
}

function registerMenus() {
  Zotero.MenuManager.registerMenu({
    menuID: MENU_ID,
    pluginID: config.addonID,
    target: "main/library/collection",
    menus: ENTRIES.map(({ l10nID, appliesTo, run }) => ({
      menuType: "menuitem",
      l10nID,
      onShowing: (_event, context: any) => {
        const row = selectedRow(context);
        context.setVisible(!!row && appliesTo(row));
      },
      onCommand: (event, context: any) => {
        const row = selectedRow(context);
        if (row) {
          run(row, (event.target as any).ownerGlobal);
        }
      },
    })),
  });
}

function unregisterMenus() {
  Zotero.MenuManager.unregisterMenu(MENU_ID);
}
