import { defaultGetKey, indexOfKey, type GetKey, type Key } from "./key";
import { isEmpty, updateList, type ListStore } from "./list";

export type Updater<T> = (item: T) => T;

export interface Mutation<T> {
  set(items: readonly T[]): void;
  insertBefore(key: Key, ...values: T[]): void;
  insertAfter(key: Key, ...values: T[]): void;
  append(...values: T[]): void;
  prepend(...values: T[]): void;
  remove(...keys: Key[]): void;
  replace(key: Key, value: T): void;
  update(key: Key, updater: Updater<T>): void;
  clear(): void;
}

/**
 * Mutation-only capability. Depends on the `ListStore` write port —
 * importing this entry point ships no selection/reorder/query code.
 * Defaults to `item.id` as the key (`defaultGetKey`).
 */
export function createMutation<T>(
  store: ListStore<T>,
  getKey: GetKey<T> = defaultGetKey as GetKey<T>,
): Mutation<T> {
  const insertAt =
    (offset: 0 | 1) =>
    (key: Key, ...values: T[]): void => {
      updateList(store, (items) => {
        const index = indexOfKey(items, getKey, key);
        if (index < 0 || isEmpty(values)) return items;
        return items.toSpliced(index + offset, 0, ...values);
      });
    };

  return {
    set: (items) => updateList(store, () => items),

    insertBefore: insertAt(0),
    insertAfter: insertAt(1),

    append: (...values) =>
      updateList(store, (items) => items.toSpliced(items.length, 0, ...values)),

    prepend: (...values) => updateList(store, (items) => items.toSpliced(0, 0, ...values)),

    remove: (...keys) =>
      updateList(store, (items) => {
        if (isEmpty(keys)) return items;
        const keySet = new Set(keys);
        return items.filter((item) => !keySet.has(getKey(item)));
      }),

    replace: (key, value) =>
      updateList(store, (items) => {
        const index = indexOfKey(items, getKey, key);
        return index < 0 ? items : items.with(index, value);
      }),

    update: (key, updater) =>
      updateList(store, (items) => {
        const index = indexOfKey(items, getKey, key);
        if (index < 0) return items;
        const current = items[index] as T;
        const updated = updater(current);
        return Object.is(updated, current) ? items : items.with(index, updated);
      }),

    clear: () => updateList(store, () => []),
  };
}
