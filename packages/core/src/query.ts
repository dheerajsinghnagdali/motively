import { defaultGetKey, indexOfKey, type GetKey, type Key } from "./key";
import type { ListSource } from "./list";

export interface Query<T> {
  readonly size: number;
  getItem(key: Key): T | undefined;
  has(key: Key): boolean;
}

/**
 * Read-only capability. Depends only on the `ListSource` read port, so it
 * works over any observable — a `Store`, a `Collection`, or a hand-rolled
 * `{ getSnapshot, subscribe }` object — and cannot mutate anything.
 */
export function createQuery<T>(
  source: ListSource<T>,
  getKey: GetKey<T> = defaultGetKey as GetKey<T>,
): Query<T> {
  return {
    get size(): number {
      return source.getSnapshot().length;
    },
    getItem(key) {
      const items = source.getSnapshot();
      const index = indexOfKey(items, getKey, key);
      return index < 0 ? undefined : items[index];
    },
    has(key) {
      return indexOfKey(source.getSnapshot(), getKey, key) >= 0;
    },
  };
}
