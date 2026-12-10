import type { Limit, Order } from "./ranking";

export { readLimit, showLimit };

const DEFAULT_LIMIT: Limit = { count: 25, order: "addedNewest" };

function showLimit(doc: Document, limit: Limit | null) {
  const { count, order } = limit ?? DEFAULT_LIMIT;
  const { enabled, countInput, orderMenu } = controls(doc);
  enabled.checked = !!limit;
  countInput.value = String(count);
  orderMenu.value = order;
  const update = () => {
    countInput.disabled = !enabled.checked;
    orderMenu.disabled = !enabled.checked;
  };
  enabled.addEventListener("command", update);
  update();
}

function readLimit(doc: Document): Limit | null {
  const { enabled, countInput, orderMenu } = controls(doc);
  if (!enabled.checked) {
    return null;
  }
  const count = Math.max(1, Math.floor(Number(countInput.value)) || 1);
  return { count, order: orderMenu.value as Order };
}

function controls(doc: Document) {
  return {
    enabled: doc.getElementById("limit-enabled") as any,
    countInput: doc.getElementById("limit-count") as HTMLInputElement,
    orderMenu: doc.getElementById("limit-order") as any,
  };
}
