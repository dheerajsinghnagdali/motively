import { defaultGetKey, sameKey, uniqueKeys, type GetKey, type Key } from "./key";
import { isEmpty, sameList, type ListSource } from "./list";
import { createStore, type Listener, type Store, type Unsubscribe } from "./store";

export interface SelectionOptions {
  initialKeys?: readonly Key[];
  /**
   * `true` (default): subscribe to the source and prune stale keys whenever
   * the list changes. `false`: no subscription at all — call `prune()`
   * yourself when you want stale keys dropped. No hidden coupling.
   */
  autoPrune?: boolean;
}

export interface Selection<T> {
  getSnapshot(): readonly Key[];
  subscribe(listener: Listener): Unsubscribe;
  getSelectedKeys(): readonly Key[];
  getSelectedItems(): T[];
  setSelectedKeys(keys: readonly Key[]): void;
  select(...keys: Key[]): void;
  deselect(...keys: Key[]): void;
  toggle(...keys: Key[]): void;
  selectAll(): void;
  clear(): void;
  isSelected(key: Key): boolean;
  isItemSelected(item: T): boolean;
  /** Drop selected keys absent from the source. No-op in effect when auto-pruning. */
  prune(): void;
  /** Stop auto-pruning subscription, if any. Safe to call when `autoPrune: false`. */
  dispose(): void;
}

/**
 * Selection-only capability. Owns its own key store; reads the item list
 * only through the `ListSource` read port. Nothing here needs `Mutation`.
 */
export function createSelection<T>(
  source: ListSource<T>,
  getKey: GetKey<T> = defaultGetKey as GetKey<T>,
  initialKeysOrOptions: readonly Key[] | SelectionOptions = [],
): Selection<T> {
  const options: SelectionOptions = Array.isArray(initialKeysOrOptions)
    ? { initialKeys: initialKeysOrOptions as readonly Key[] }
    : (initialKeysOrOptions as SelectionOptions);
  const autoPrune = options.autoPrune ?? true;

  const pruneKeys = (keys: readonly Key[]): readonly Key[] => {
    const available = new Set(source.getSnapshot().map((item) => getKey(item)));
    return keys.filter((key) => available.has(key));
  };

  const state: Store<readonly Key[]> = createStore<readonly Key[]>(
    uniqueKeys(pruneKeys(options.initialKeys ?? [])),
  );

  const normalize = (keys: readonly Key[]): readonly Key[] => {
    const current = state.getSnapshot();
    const unique = uniqueKeys(keys);
    // Keys are a set: re-submitting the same keys in another order is a no-op.
    return sameList(current, unique, { ordered: false }) ? current : unique;
  };

  const prune = (): void => {
    state.setState(normalize(pruneKeys(state.getSnapshot())));
  };

  const stopPruning: Unsubscribe = autoPrune ? source.subscribe(prune) : () => {};

  const selection: Selection<T> = {
    getSnapshot: () => state.getSnapshot(),
    subscribe: (listener) => state.subscribe(listener),

    getSelectedKeys: () => state.getSnapshot(),

    getSelectedItems: () => {
      const selected = new Set(state.getSnapshot());
      return source.getSnapshot().filter((item) => selected.has(getKey(item)));
    },

    setSelectedKeys: (keys) => state.setState(normalize(pruneKeys(keys))),

    select: (...keys) => {
      const current = state.getSnapshot();
      state.setState(normalize(current.toSpliced(current.length, 0, ...pruneKeys(keys))));
    },

    deselect: (...keys) => {
      // No pruneKeys gate: a stale-but-selected key must still be removable.
      const removing = new Set(keys);
      state.setState(normalize(state.getSnapshot().filter((key) => !removing.has(key))));
    },

    toggle: (...keys) => {
      let next: readonly Key[] = state.getSnapshot();
      for (const key of keys) {
        const index = next.findIndex((existing) => sameKey(existing, key));
        if (index >= 0) {
          next = next.toSpliced(index, 1);
        } else if (!isEmpty(pruneKeys([key]))) {
          next = next.toSpliced(next.length, 0, key);
        }
      }
      state.setState(normalize(next));
    },

    selectAll: () => state.setState(normalize(source.getSnapshot().map((item) => getKey(item)))),

    clear: () => state.setState(normalize([])),

    isSelected: (key) =>
      !isEmpty(pruneKeys([key])) &&
      state.getSnapshot().some((candidate) => sameKey(candidate, key)),

    isItemSelected: (item) =>
      !isEmpty(pruneKeys([getKey(item)])) &&
      state.getSnapshot().some((candidate) => sameKey(candidate, getKey(item))),

    prune,
    dispose: stopPruning,
  };

  return selection;
}
