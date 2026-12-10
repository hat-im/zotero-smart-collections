export type { Limit, Order };
export { ORDERS, applyLimit };

type Order =
  | "addedNewest"
  | "addedOldest"
  | "modifiedNewest"
  | "publishedNewest"
  | "publishedOldest"
  | "title"
  | "creator"
  | "random";

interface Limit {
  count: number;
  order: Order;
}

interface Ranking {
  keyOf: (item: Zotero.Item) => string;
  descending?: boolean;
}

const ORDERS: Record<Order, Ranking> = {
  addedNewest: { keyOf: (item) => item.dateAdded, descending: true },
  addedOldest: { keyOf: (item) => item.dateAdded },
  modifiedNewest: { keyOf: (item) => item.dateModified, descending: true },
  publishedNewest: { keyOf: publicationDate, descending: true },
  publishedOldest: { keyOf: publicationDate },
  title: { keyOf: (item) => item.getDisplayTitle() },
  creator: { keyOf: (item) => item.firstCreator },
  random: { keyOf: (item) => Zotero.Utilities.Internal.md5(item.key) },
};

function publicationDate(item: Zotero.Item) {
  if (!item.isRegularItem()) {
    return "";
  }
  const date = item.getField("date", true, true) as string;
  return date.startsWith("0000") ? "" : date;
}

function applyLimit(items: Zotero.Item[], limit: Limit | null) {
  if (!limit) {
    return items;
  }
  const { keyOf, descending } = ORDERS[limit.order];
  const direction = descending ? -1 : 1;
  return items
    .map((item) => ({ item, value: keyOf(item) }))
    .sort((a, b) => {
      if (!a.value || !b.value) {
        return Number(!a.value) - Number(!b.value);
      }
      return (
        direction * a.value.localeCompare(b.value) || a.item.id - b.item.id
      );
    })
    .slice(0, limit.count)
    .map(({ item }) => item);
}
