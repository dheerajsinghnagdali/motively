import type { Observable } from "@motively/core";

/**
 * Minimal bridge: returns a getter that reads current snapshot.
 * For reactive Angular signals, call inside an effect/integration that re-reads on subscribe.
 * Pair with `watchStore` to wire into Angular signal/setter.
 */
export function snapshot<T>(store: Observable<T>): () => T {
  return () => store.getSnapshot();
}

export function watchStore<T>(store: Observable<T>, onChange: (value: T) => void): () => void {
  onChange(store.getSnapshot());
  return store.subscribe(() => onChange(store.getSnapshot()));
}
