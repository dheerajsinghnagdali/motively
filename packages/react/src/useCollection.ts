import { useEffect, useState } from "react";
import {
  createCollection,
  type Collection,
  type CollectionCaps,
  type CollectionOptions,
  type GetKey,
  type Key,
  type Mutation,
  type Observable,
  type Query,
  type Reorder,
  type Selection,
  type SelectionOptions,
} from "@motively/core";
import { useStore } from "./useStore";

/** Selection methods flattened into `useCollection` (`clear` excluded: it means mutation's `clear`). */
type FlattenedSelection<T> = Omit<
  Selection<T>,
  "clear" | "getSnapshot" | "subscribe" | "dispose" | "getSelectedKeys"
>;

type UseCollectionResult<T, O extends CollectionOptions<T>> = {
  items: readonly T[];
  setItems: (items: readonly T[]) => void;
} & (O["mutation"] extends true ? Mutation<T> : {}) &
  (O["reorder"] extends true ? Reorder<T> : {}) &
  (O["query"] extends true ? Query<T> : {}) &
  (O["selection"] extends readonly Key[] | SelectionOptions ? FlattenedSelection<T> : {});

type LegacyCaps<T> = {
  mutation: true;
  reorder: true;
  query: true;
  selection: readonly Key[];
  getKey?: GetKey<T>;
};

interface BuiltCollection<T> {
  setItems: (items: readonly T[]) => void;
  dispose: () => void;
  mutation?: Mutation<T>;
  reorder?: Reorder<T>;
  query?: Query<T>;
  selection?: Selection<T>;
}

/**
 * Creates a `Collection` once (same overloads as `createCollection`),
 * exposes reactive items + flattened capability methods, and disposes
 * it on unmount. The collection instance itself is never returned.
 * Note: flattened `clear` is mutation's (clear items); clear a selection
 * via `setSelectedKeys([])`.
 */
export function useCollection<T>(
  initialItems?: readonly T[],
  getKey?: GetKey<T>,
  initialSelectedKeys?: readonly Key[],
): UseCollectionResult<T, LegacyCaps<T>>;
export function useCollection<T, O extends CollectionOptions<T>>(
  initialItems: readonly T[] | undefined,
  options: O,
): UseCollectionResult<T, O>;
export function useCollection<T>(
  initialItems: readonly T[] = [],
  getKeyOrOptions?: GetKey<T> | CollectionOptions<T>,
  initialSelectedKeys: readonly Key[] = [],
): UseCollectionResult<T, CollectionOptions<T>> {
  const [collection] = useState<Collection<T> | CollectionCaps<T, CollectionOptions<T>>>(() =>
    getKeyOrOptions !== undefined && typeof getKeyOrOptions === "object"
      ? createCollection(initialItems, getKeyOrOptions)
      : createCollection(initialItems, getKeyOrOptions, initialSelectedKeys),
  );
  const items = useStore(collection as Observable<readonly T[]>);

  useEffect(() => () => collection.dispose(), [collection]);

  const caps = collection as unknown as BuiltCollection<T>;
  const selection = caps.selection;

  const result = {
    items,
    setItems: caps.setItems,
    ...(selection
      ? {
          getSelectedItems: selection.getSelectedItems,
          setSelectedKeys: selection.setSelectedKeys,
          select: selection.select,
          deselect: selection.deselect,
          toggle: selection.toggle,
          selectAll: selection.selectAll,
          isSelected: selection.isSelected,
          isItemSelected: selection.isItemSelected,
          prune: selection.prune,
        }
      : {}),
    ...caps.mutation,
    ...caps.reorder,
    ...caps.query,
  };

  return result as unknown as UseCollectionResult<T, CollectionOptions<T>>;
}
