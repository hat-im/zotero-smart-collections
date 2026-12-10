import { config } from "../package.json";

export { createPlugin };

function createPlugin() {
  const data = { initialized: false };

  async function onStartup() {
    await Promise.all([
      Zotero.initializationPromise,
      Zotero.unlockPromise,
      Zotero.uiReadyPromise,
    ]);
    data.initialized = true;
  }

  function onMainWindowLoad() {}

  function onMainWindowUnload() {}

  function onShutdown() {
    // @ts-expect-error - Plugin instance is not typed
    delete Zotero[config.addonInstance];
  }

  const hooks = {
    onStartup,
    onShutdown,
    onMainWindowLoad,
    onMainWindowUnload,
  };

  return { data, hooks };
}
