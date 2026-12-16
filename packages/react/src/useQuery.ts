import { useState } from "react";
import { createQuery, type GetKey, type ListSource, type Query } from "@motively/core";
import { useStore } from "./useStore";

/** Creates a `Query` once over the given source; exposes reactive items + its flattened methods. */
export function useQuery<T>(
  source: ListSource<T>,
  getKey?: GetKey<T>,
): { items: readonly T[] } & Query<T> {
  const [query] = useState(() => createQuery(source, getKey));
  const items = useStore(source);
  // Spread evaluates the `size` getter at render time; items change re-renders.
  return { items, ...query };
}
