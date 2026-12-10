import { config } from "../package.json";
import { findDefinition, saveDefinition } from "./modules/definitions";
import { openEditor } from "./modules/editor";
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
    startRefresher();
    data.initialized = true;
  }

  function onMainWindowLoad() {}

  function onMainWindowUnload() {}

  function onShutdown() {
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
