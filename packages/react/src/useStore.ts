import { useSyncExternalStore } from "react";
import type { Observable } from "@motively/core";

export function useStore<T>(store: Observable<T>): T {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
