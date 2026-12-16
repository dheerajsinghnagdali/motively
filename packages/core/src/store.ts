export type Listener = () => void;
export type Unsubscribe = () => void;

/** Read port. The only thing most capabilities depend on — not `Store`. */
export interface Observable<T> {
  getSnapshot(): T;
  subscribe(listener: Listener): Unsubscribe;
}

export type Readable<T> = Observable<T>;

/**
 * Write port. Implementations must skip notification when the next state
 * is `Object.is`-identical to the current one (as `Store` does), so
 * capabilities can signal no-ops by returning the previous snapshot.
 */
export interface Writable<T> extends Observable<T> {
  setState(next: T | ((prev: T) => T)): void;
}

export type MutableStore<T> = Writable<T>;

export class Store<T> implements Writable<T> {
  private state: T;
  private readonly listeners = new Set<Listener>();

  constructor(initialState: T) {
    this.state = initialState;
  }

  getSnapshot = (): T => {
    return this.state;
  };

  subscribe = (listener: Listener): Unsubscribe => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  setState = (next: T | ((prev: T) => T)): void => {
    const value = typeof next === "function" ? (next as (prev: T) => T)(this.state) : next;
    if (Object.is(value, this.state)) return;
    this.state = value;
    this.emit();
  };

  protected emit(): void {
    for (const listener of this.listeners) listener();
  }
}

export function createStore<T>(initialState: T): Store<T> {
  return new Store(initialState);
}
