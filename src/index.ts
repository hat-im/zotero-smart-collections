import { config } from "../package.json";
import { createPlugin } from "./plugin";

// @ts-expect-error - Plugin instance is not typed
Zotero[config.addonInstance] ??= createPlugin();
