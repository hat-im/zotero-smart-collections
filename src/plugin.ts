import { config } from "../package.json";
import { findDefinition, saveDefinition } from "./modules/definitions";
import { openEditor } from "./modules/editor";
import { registerMenus, unregisterMenus } from "./modules/menu";
import { refreshNow, startRefresher, stopRefresher } from "./modules/refresher";

export { createPlugin };

function createPlugin() {
  const data = { initialized: false };

  async function onStartup() {
    await Promise.all([
      Zotero.initializationPromise,
      Zotero.unlockPromise,
      Zotero.uiReadyPromise,
    ]);
    Zotero.getMainWindows().forEach(onMainWindowLoad);
    registerMenus();
    startRefresher();
    data.initialized = true;
  }

  function onMainWindowLoad(win: _ZoteroTypes.MainWindow) {
    win.MozXULElement.insertFTLIfNeeded(`${config.addonRef}-mainWindow.ftl`);
  }

  function onMainWindowUnload() {}

  function onShutdown() {
    unregisterMenus();
    stopRefresher();
    // @ts-expect-error - Plugin instance is not typed
    delete Zotero[config.addonInstance];
  }

  const hooks = {
    onStartup,
    onShutdown,
    onMainWindowLoad,
    onMainWindowUnload,
  };
  const api = { findDefinition, saveDefinition, openEditor, refreshNow };
  return { data, hooks, api };
}
