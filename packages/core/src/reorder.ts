import { defaultGetKey, indexOfKey, sameKey, type GetKey, type Key } from "./key";
import { isEmpty, updateList, type ListStore } from "./list";

export interface Reorder<T> {
  moveBefore(key: Key, targetKey: Key): void;
  moveAfter(key: Key, targetKey: Key): void;
  moveKeysBefore(targetKey: Key, ...keys: Key[]): void;
  moveKeysAfter(targetKey: Key, ...keys: Key[]): void;
  moveToStart(key: Key): void;
  moveToEnd(key: Key): void;
  swap(firstKey: Key, secondKey: Key): void;
}

/** Reorder-only capability. Depends only on the `ListStore` write port. */
export function createReorder<T>(
  store: ListStore<T>,
  getKey: GetKey<T> = defaultGetKey as GetKey<T>,
): Reorder<T> {
  const relocate =
    (keys: readonly Key[], targetKey: Key, offset: 0 | 1) =>
    (items: readonly T[]): readonly T[] => {
      if (isEmpty(keys) || keys.some((key) => sameKey(key, targetKey))) return items;
      const keySet = new Set(keys);
      const moving = items.filter((item) => keySet.has(getKey(item)));
      if (isEmpty(moving)) return items;
      const remaining = items.filter((item) => !keySet.has(getKey(item)));
      const targetIndex = indexOfKey(remaining, getKey, targetKey);
      if (targetIndex < 0) return items;
      return remaining.toSpliced(targetIndex + offset, 0, ...moving);
    };

  const moveToEdge =
    (toStart: boolean) =>
    (key: Key): void => {
      updateList(store, (items) => {
        const index = indexOfKey(items, getKey, key);
        if (index < 0) return items;
        const item = items[index] as T;
        const rest = items.toSpliced(index, 1);
        return toStart ? rest.toSpliced(0, 0, item) : rest.toSpliced(rest.length, 0, item);
      });
    };

  return {
    moveBefore: (key, targetKey) => updateList(store, relocate([key], targetKey, 0)),
    moveAfter: (key, targetKey) => updateList(store, relocate([key], targetKey, 1)),
    moveKeysBefore: (targetKey, ...keys) => updateList(store, relocate(keys, targetKey, 0)),
    moveKeysAfter: (targetKey, ...keys) => updateList(store, relocate(keys, targetKey, 1)),
    moveToStart: moveToEdge(true),
    moveToEnd: moveToEdge(false),
    swap: (firstKey, secondKey) =>
      updateList(store, (items) => {
        const first = indexOfKey(items, getKey, firstKey);
        const second = indexOfKey(items, getKey, secondKey);
        if (first < 0 || second < 0 || first === second) return items;
        return items.with(first, items[second] as T).with(second, items[first] as T);
      }),
  };
}
