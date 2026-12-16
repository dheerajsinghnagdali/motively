export type Key = string | number | bigint;

export interface Item {
  id: Key;
}

/** Unconstrained: any `T` works once you supply `getKey`. */
export type GetKey<T> = (item: T) => Key;

export function defaultGetKey<T extends Item>(item: T): Key {
  return item.id;
}

export function sameKey(a: Key, b: Key): boolean {
  return Object.is(a, b);
}

export function uniqueKeys(keys: readonly Key[]): Key[] {
  return [...new Set(keys)];
}

export function indexOfKey<T>(items: readonly T[], getKey: GetKey<T>, key: Key): number {
  return items.findIndex((item) => sameKey(getKey(item), key));
}

export function itemByKey<T>(items: readonly T[], getKey: GetKey<T>, key: Key): T | undefined {
  const index = indexOfKey(items, getKey, key);
  return index < 0 ? undefined : items[index];
}
