import { allDefinitions } from "./definitions";
import { isWriting, syncCollection } from "./membership";

export { refreshNow, startRefresher, stopRefresher };

const { setTimeout, clearTimeout, setInterval, clearInterval } =
  ChromeUtils.importESModule("resource://gre/modules/Timer.sys.mjs");

const DEBOUNCE_MS = 1000;
const RELATIVE_DATE_RECHECK_MS = 60 * 60 * 1000;
const MAX_PASSES_FOR_CHAINED_COLLECTIONS = 5;
const WATCHED_TYPES = [
  "item",
  "item-tag",
  "tag",
  "collection",
  "collection-item",
  "search",
  "trash",
] as const;

let observerID: string | undefined;
let timeout: number | undefined;
let interval: number | undefined;
let queue: Promise<void> = Promise.resolve();

function startRefresher() {
  observerID = Zotero.Notifier.registerObserver(
    { notify: () => void (isWriting() || scheduleRefresh()) },
    [...WATCHED_TYPES],
    "smartcollections",
  );
  interval = setInterval(scheduleRefresh, RELATIVE_DATE_RECHECK_MS);
  scheduleRefresh();
}

function stopRefresher() {
  if (observerID) {
    Zotero.Notifier.unregisterObserver(observerID);
  }
  clearTimeout(timeout);
  clearInterval(interval);
}

function scheduleRefresh() {
  clearTimeout(timeout);
  timeout = setTimeout(refreshNow, DEBOUNCE_MS);
}

function refreshNow() {
  queue = queue.then(refreshAll).catch((error) => Zotero.logError(error));
  return queue;
}

async function refreshAll() {
  for (let pass = 0; pass < MAX_PASSES_FOR_CHAINED_COLLECTIONS; pass++) {
    if (!(await refreshOnce())) {
      return;
    }
  }
}

async function refreshOnce() {
  let changed = false;
  for (const definition of allDefinitions()) {
    try {
      changed = (await syncCollection(definition)) || changed;
    } catch (error) {
      Zotero.logError(error as Error);
    }
  }
  return changed;
}
