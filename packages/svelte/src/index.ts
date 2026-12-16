import type { Observable } from "@motively/core";

export type SvelteSubscriber<T> = (value: T) => void;
export interface SvelteReadable<T> {
  subscribe(run: SvelteSubscriber<T>): () => void;
}

/** Adapts a Motively observable to Svelte's store contract (`$store` works). */
export function toSvelteStore<T>(store: Observable<T>): SvelteReadable<T> {
  return {
    subscribe(run) {
      run(store.getSnapshot());
      return store.subscribe(() => run(store.getSnapshot()));
    },
  };
}
