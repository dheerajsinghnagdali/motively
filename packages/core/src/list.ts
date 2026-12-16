import { createStore, type MutableStore, type Observable } from "./store";

/** Read port for a list. `Query`/`Selection` depend only on this. */
export type ListSource<T> = Observable<readonly T[]>;

/** Read+write port for a list. Only mutating capabilities depend on this. */
export type ListStore<T> = MutableStore<readonly T[]>;

export function createListStore<T>(initialItems: readonly T[] = []): ListStore<T> {
  return createStore<readonly T[]>(initialItems.slice());
}

/** The single emptiness check for lists — use instead of `items.length === 0`. */
export function isEmpty<T>(items: readonly T[]): boolean {
  return items.length === 0;
}

export type Equals<T> = (a: T, b: T) => boolean;

export interface SameListOptions<T> {
  /** Element equality. Defaults to `Object.is`. */
  equals?: Equals<T>;
  /**
   * `true` (default): position matters — `[1, 2]` ≠ `[2, 1]`.
   * `false`: set equality — order ignored, duplicates collapse.
   */
  ordered?: boolean;
}

/**
 * The one list-equality abstraction, covering both former helpers:
 * - items (default): `sameList(next, prev)` — ordered, `Object.is` per element.
 * - keys: `sameList(current, next, { ordered: false })` — unordered set equality.
 *
 * Ordered is O(n). Unordered with default equality is O(n) via `Set` subset
 * checks; a custom `equals` cannot use `Set` (SameValueZero), so it falls
 * back to subset checks in both directions under `equals` (O(n·m)).
 */
export function sameList<T>(
  a: readonly T[],
  b: readonly T[],
  options: SameListOptions<T> = {},
): boolean {
  const { ordered = true, equals = Object.is } = options;
  if (a === b) return true;
  if (ordered) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => equals(item, b[index] as T));
  }
  return (
    a.every((item) => b.some((candidate) => equals(item, candidate))) &&
    b.every((item) => a.some((candidate) => equals(item, candidate)))
  );
}

/**
 * Applies `update` to the current list. If the result is element-identical
 * to the previous list it is dropped: snapshot reference stays stable and
 * subscribers are not notified.
 */
export function updateList<T>(
  store: ListStore<T>,
  update: (items: readonly T[]) => readonly T[],
): void {
  store.setState((prev) => {
    const next = update(prev);
    return sameList(next, prev) ? prev : [...next];
  });
}
