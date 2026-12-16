import { defaultGetKey, type GetKey, type Key } from "./key";
import { createListStore, updateList, type ListStore } from "./list";
import { createMutation, type Mutation } from "./mutation";
import { createQuery, type Query } from "./query";
import { createReorder, type Reorder } from "./reorder";
import { createSelection, type Selection, type SelectionOptions } from "./selection";
import type { Listener, Unsubscribe } from "./store";

/**
 * Opt-in options. A capability exists only when its key is present:
 * `mutation: true`, `selection: ["a"]`, `selection: { autoPrune: false }`, …
 * Omit a key and that code is neither constructed nor subscribed.
 */
export interface CollectionOptions<T> {
  getKey?: GetKey<T>;
  mutation?: true;
  reorder?: true;
  query?: true;
  selection?: readonly Key[] | SelectionOptions | false;
}

export interface CollectionBase<T> {
  readonly store: ListStore<T>;
  readonly getKey: GetKey<T>;
  getItems(): readonly T[];
  getSnapshot(): readonly T[];
  setItems(items: readonly T[]): void;
  subscribe(listener: Listener): Unsubscribe;
  dispose(): void;
}

/** Capabilities actually requested via `CollectionOptions`, at the type level too. */
export type CollectionCaps<T, O extends CollectionOptions<T>> = CollectionBase<T> &
  (O["mutation"] extends true ? { readonly mutation: Mutation<T> } : {}) &
  (O["reorder"] extends true ? { readonly reorder: Reorder<T> } : {}) &
  (O["query"] extends true ? { readonly query: Query<T> } : {}) &
  (O["selection"] extends readonly Key[] | SelectionOptions
    ? { readonly selection: Selection<T> }
    : {});

interface BuiltCaps<T> {
  mutation?: Mutation<T>;
  reorder?: Reorder<T>;
  query?: Query<T>;
  selection?: Selection<T>;
}

function build<T>(
  initialItems: readonly T[],
  getKey: GetKey<T>,
  caps: CollectionOptions<T>,
): CollectionBase<T> & BuiltCaps<T> {
  const store = createListStore(initialItems);
  const selectionOption = caps.selection;
  const selection: Selection<T> | undefined =
    selectionOption === undefined || selectionOption === false
      ? undefined
      : createSelection(
          store,
          getKey,
          Array.isArray(selectionOption) ? selectionOption : selectionOption,
        );

  const collection: CollectionBase<T> & BuiltCaps<T> = {
    store,
    getKey,
    getItems: () => store.getSnapshot(),
    getSnapshot: () => store.getSnapshot(),
    setItems: (items) => updateList(store, () => items),
    subscribe: (listener) => store.subscribe(listener),
    dispose: () => selection?.dispose(),
  };

  if (caps.mutation === true) collection.mutation = createMutation(store, getKey);
  if (caps.reorder === true) collection.reorder = createReorder(store, getKey);
  if (caps.query === true) collection.query = createQuery(store, getKey);
  if (selection) collection.selection = selection;

  return collection;
}

/**
 * Legacy full-bundle collection (all capabilities, auto-pruning selection).
 * Prefer the standalone factories (`createMutation`, …) or the options
 * overload of `createCollection` when you only need some capabilities —
 * this constructor is kept for backward compatibility.
 */
export class Collection<T> {
  readonly store: ListStore<T>;
  readonly getKey: GetKey<T>;
  readonly mutation: Mutation<T>;
  readonly selection: Selection<T>;
  readonly reorder: Reorder<T>;
  readonly query: Query<T>;

  constructor(
    initialItems: readonly T[] = [],
    getKey: GetKey<T> = defaultGetKey as GetKey<T>,
    initialSelectedKeys: readonly Key[] = [],
  ) {
    const built = build<T>(initialItems, getKey, {
      mutation: true,
      reorder: true,
      query: true,
      selection: initialSelectedKeys,
    });
    this.store = built.store;
    this.getKey = built.getKey;
    this.mutation = built.mutation as Mutation<T>;
    this.selection = built.selection as Selection<T>;
    this.reorder = built.reorder as Reorder<T>;
    this.query = built.query as Query<T>;
  }

  getItems = (): readonly T[] => this.store.getSnapshot();
  getSnapshot = (): readonly T[] => this.store.getSnapshot();
  setItems = (items: readonly T[]): void => {
    updateList(this.store, () => items);
  };
  subscribe = (listener: Listener): Unsubscribe => this.store.subscribe(listener);

  dispose(): void {
    this.selection.dispose();
  }
}

export function createCollection<T>(
  initialItems?: readonly T[],
  getKey?: GetKey<T>,
  initialSelectedKeys?: readonly Key[],
): Collection<T>;
export function createCollection<T, O extends CollectionOptions<T>>(
  initialItems: readonly T[] | undefined,
  options: O,
): CollectionCaps<T, O>;
export function createCollection<T>(
  initialItems: readonly T[] = [],
  getKeyOrOptions?: GetKey<T> | CollectionOptions<T>,
  initialSelectedKeys: readonly Key[] = [],
): Collection<T> | CollectionCaps<T, CollectionOptions<T>> {
  if (getKeyOrOptions !== undefined && typeof getKeyOrOptions === "object") {
    const options = getKeyOrOptions;
    const getKey = (options.getKey ?? defaultGetKey) as GetKey<T>;
    return build(initialItems, getKey, options);
  }
  return new Collection(
    initialItems,
    (getKeyOrOptions as GetKey<T> | undefined) ?? (defaultGetKey as GetKey<T>),
    initialSelectedKeys,
  );
}
