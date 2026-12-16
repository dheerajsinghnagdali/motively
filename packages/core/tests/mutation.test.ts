import { describe, expect, it, vi } from "vitest";
import { createListStore } from "../src/list";
import { createMutation } from "../src/mutation";
import type { Item, Key } from "../src/key";

const item = (id: Key): Item => ({ id });
const ids = (items: readonly Item[]): Key[] => items.map((entry) => entry.id);
const setup = (initial: readonly Item[] = [item("a"), item("b"), item("c")]) => {
  const store = createListStore<Item>(initial);
  return { store, mutation: createMutation(store) };
};

describe("mutation.set", () => {
  it("replaces the whole list", () => {
    const { store, mutation } = setup();
    mutation.set([item("x"), item("y")]);
    expect(ids(store.getSnapshot())).toEqual(["x", "y"]);
  });

  it("set with element-identical items is a no-op (stable ref, no notify)", () => {
    const items = [item("a"), item("b")];
    const { store, mutation } = setup(items);
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.set([...items]);
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("set copies input: later mutation of the argument does not leak into the store", () => {
    const { store, mutation } = setup();
    const next = [item("x")];
    mutation.set(next);
    next.push(item("y"));
    expect(ids(store.getSnapshot())).toEqual(["x"]);
    expect(store.getSnapshot()).not.toBe(next);
  });

  it("set([]) empties; set on empty store works", () => {
    const { store, mutation } = setup([item("a")]);
    mutation.set([]);
    expect(store.getSnapshot()).toEqual([]);
    mutation.set([item("a")]);
    expect(ids(store.getSnapshot())).toEqual(["a"]);
  });
});

describe("mutation.append / prepend", () => {
  it("append adds in argument order at the end", () => {
    const { store, mutation } = setup([item("a")]);
    mutation.append(item("b"), item("c"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c"]);
  });

  it("prepend adds in argument order at the start", () => {
    const { store, mutation } = setup([item("c")]);
    mutation.prepend(item("a"), item("b"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c"]);
  });

  it("append/prepend with no values are no-ops", () => {
    const { store, mutation } = setup();
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.append();
    mutation.prepend();
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("append/prepend work on empty store", () => {
    const { store, mutation } = setup([]);
    mutation.append(item("b"));
    mutation.prepend(item("a"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b"]);
  });

  it("does not mutate the previous snapshot", () => {
    const { store, mutation } = setup([item("a")]);
    const before = store.getSnapshot();
    mutation.append(item("b"));
    expect(ids(before)).toEqual(["a"]);
    expect(store.getSnapshot()).not.toBe(before);
  });
});

describe("mutation.insertBefore / insertAfter", () => {
  it("inserts multiple values in order", () => {
    const { store, mutation } = setup([item("a"), item("d")]);
    mutation.insertAfter("a", item("b"), item("c"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c", "d"]);
    mutation.insertBefore("d", item("x"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c", "x", "d"]);
  });

  it("inserts at both ends", () => {
    const { store, mutation } = setup([item("b")]);
    mutation.insertBefore("b", item("a"));
    mutation.insertAfter("b", item("c"));
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c"]);
  });

  it("missing anchor key or no values: no-op, no notify", () => {
    const { store, mutation } = setup();
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.insertBefore("missing", item("x"));
    mutation.insertAfter("missing", item("x"));
    mutation.insertBefore("a");
    mutation.insertAfter("a");
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("mutation.remove", () => {
  it("removes multiple keys at once, missing keys ignored", () => {
    const { store, mutation } = setup();
    mutation.remove("a", "c", "missing");
    expect(ids(store.getSnapshot())).toEqual(["b"]);
  });

  it("remove() with no keys and remove of missing keys are no-ops", () => {
    const { store, mutation } = setup();
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.remove();
    mutation.remove("missing");
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("removing everything yields empty list", () => {
    const { store, mutation } = setup([item("a")]);
    mutation.remove("a");
    expect(store.getSnapshot()).toEqual([]);
  });

  it("remove is strict about key type (1 does not remove '1')", () => {
    const { store, mutation } = setup([item("1")]);
    mutation.remove(1);
    expect(ids(store.getSnapshot())).toEqual(["1"]);
  });
});

describe("mutation.replace / update", () => {
  it("replace swaps the item at key, keeping position", () => {
    const { store, mutation } = setup();
    mutation.replace("b", item("x"));
    expect(ids(store.getSnapshot())).toEqual(["a", "x", "c"]);
  });

  it("replace with missing key is a no-op; replace with same reference is a no-op", () => {
    const { store, mutation } = setup();
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.replace("missing", item("x"));
    mutation.replace("b", before[1] as Item);
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("update transforms only the targeted item, once", () => {
    const { store, mutation } = setup();
    const updater = vi.fn((entry: Item) => ({ id: `${entry.id}!` }));
    mutation.update("b", updater);
    expect(updater).toHaveBeenCalledTimes(1);
    expect(ids(store.getSnapshot())).toEqual(["a", "b!", "c"]);
  });

  it("update on missing key does not invoke updater and is a no-op", () => {
    const { store, mutation } = setup();
    const updater = vi.fn((entry: Item) => entry);
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.update("missing", updater);
    expect(updater).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("update returning the same item is a no-op (stable ref, no notify)", () => {
    const { store, mutation } = setup();
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.update("a", (entry) => entry);
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("mutation.clear", () => {
  it("empties non-empty list", () => {
    const { store, mutation } = setup();
    mutation.clear();
    expect(store.getSnapshot()).toEqual([]);
  });

  it("clear on already-empty list is a no-op", () => {
    const { store, mutation } = setup([]);
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    mutation.clear();
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("mutation-only composition", () => {
  it("to-do list needs no selection/reorder/query", () => {
    const store = createListStore([
      { key: "buy", title: "buy" },
      { key: "read", title: "read" },
    ]);
    const mutation = createMutation(store, (t) => t.key);

    mutation.append({ key: "ship", title: "ship" });
    mutation.remove("buy");
    mutation.update("ship", (t) => ({ ...t, title: "shipped" }));

    expect(store.getSnapshot().map((t) => t.title)).toEqual(["read", "shipped"]);
  });
});

describe("mutation with custom getKey", () => {
  it("operates on key field other than id, over non-Item values", () => {
    type Todo = { key: string; title: string };
    const store = createListStore<Todo>([{ key: "1", title: "a" }]);
    const mutation = createMutation(store, (t) => t.key);
    mutation.append({ key: "2", title: "b" });
    mutation.remove("1");
    expect(store.getSnapshot()).toEqual([{ key: "2", title: "b" }]);
  });

  it("works over primitives with identity getKey", () => {
    const store = createListStore<string>(["a", "b"]);
    const mutation = createMutation(store, (s) => s);
    mutation.insertAfter("a", "x");
    mutation.remove("b");
    expect(store.getSnapshot()).toEqual(["a", "x"]);
  });
});
