import { useState } from "react";
import { createReorder, type GetKey, type ListStore, type Reorder } from "@motively/core";
import { useStore } from "./useStore";

/** Creates a `Reorder` once over the given store; exposes reactive items + its flattened methods. */
export function useReorder<T>(
  store: ListStore<T>,
  getKey?: GetKey<T>,
): { items: readonly T[] } & Reorder<T> {
  const [reorder] = useState(() => createReorder(store, getKey));
  const items = useStore(store);
  return { items, ...reorder };
}
