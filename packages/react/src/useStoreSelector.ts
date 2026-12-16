import { useSyncExternalStore } from "react";
import type { Observable } from "@motively/core";

export function useStoreSelector<T, S>(store: Observable<T>, selector: (state: T) => S): S {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getSnapshot()),
    () => selector(store.getSnapshot()),
  );
}
