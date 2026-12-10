import { config } from "../../package.json";
import type { Limit } from "./ranking";

export type { Condition, Definition };
export { allDefinitions, findDefinition, removeDefinition, saveDefinition };

interface Condition {
  condition: string;
  operator: string;
  value: string;
}

interface Definition {
  libraryID: number;
  key: string;
  conditions: Condition[];
  limit: Limit | null;
}

const PREF = `${config.prefsPrefix}.definitions`;

function allDefinitions(): Definition[] {
  return JSON.parse((Zotero.Prefs.get(PREF, true) as string) || "[]");
}

function findDefinition(libraryID: number, key: string) {
  return allDefinitions().find(
    (other) => other.libraryID === libraryID && other.key === key,
  );
}

function saveDefinition(definition: Definition) {
  const { libraryID, key } = definition;
  removeDefinition(libraryID, key);
  store([...allDefinitions(), definition]);
}

function removeDefinition(libraryID: number, key: string) {
  store(
    allDefinitions().filter(
      (other) => other.libraryID !== libraryID || other.key !== key,
    ),
  );
}

function store(definitions: Definition[]) {
  Zotero.Prefs.set(PREF, JSON.stringify(definitions), true);
}
