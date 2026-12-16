import { useState } from "react";
import { createMutation, type GetKey, type ListStore, type Mutation } from "@motively/core";
import { useStore } from "./useStore";

/** Creates a `Mutation` once over the given store; exposes reactive items + its flattened methods. */
export function useMutation<T>(
  store: ListStore<T>,
  getKey?: GetKey<T>,
): { items: readonly T[] } & Mutation<T> {
  const [mutation] = useState(() => createMutation(store, getKey));
  const items = useStore(store);
  return { items, ...mutation };
}
