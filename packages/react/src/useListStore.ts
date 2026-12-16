import { useState } from "react";
import { createListStore, type ListStore } from "@motively/core";
import { useStore } from "./useStore";

/** Creates a `ListStore` once; exposes reactive items + flattened `setState`. */
export function useListStore<T>(initialItems: readonly T[] = []): {
  items: readonly T[];
  setState: ListStore<T>["setState"];
} {
  const [store] = useState(() => createListStore<T>(initialItems));
  const items = useStore(store);
  return { items, setState: store.setState };
}
