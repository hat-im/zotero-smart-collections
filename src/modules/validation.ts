import type { Condition } from "./definitions";

export { selfReferenceError };

function selfReferenceError(conditions: Condition[], key?: string) {
  const names = conditions.map(({ condition, value }) => ({
    name: condition.split("/")[0],
    value,
  }));
  if (names.some(({ name }) => name === "unfiled")) {
    return "smartcollections-error-unfiled";
  }
  const referencesItself = names.some(
    ({ name, value }) =>
      name === "collection" && key && String(value).endsWith(key),
  );
  return referencesItself ? "smartcollections-error-self" : null;
}
