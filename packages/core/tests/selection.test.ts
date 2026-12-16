import { describe, expect, it, vi } from "vitest";
import {
  createCollection,
  createListStore,
  createMutation,
  createSelection,
  type Item,
} from "../src/index";

const item = (id: Item["id"]): Item => ({ id });

describe("selection category", () => {
  it("selects, deselects, and toggles keys", () => {
    const collection = createCollection([item("a"), item("b")]);

    collection.selection.select("a", "b");
    expect(collection.selection.getSelectedKeys()).toEqual(["a", "b"]);

    collection.selection.toggle("a", "b");
    expect(collection.selection.getSelectedKeys()).toEqual([]);

    collection.selection.select("a");
    collection.selection.deselect("a");
    expect(collection.selection.getSelectedKeys()).toEqual([]);
  });

  it("selectAll uses item ids", () => {
    const collection = createCollection([item("a"), item("b")]);
    collection.selection.selectAll();
    expect(collection.selection.getSelectedKeys()).toEqual(["a", "b"]);
  });

  it("prunes keys absent from the array", () => {
    const collection = createCollection([item("a")], undefined, ["a", "b"]);
    expect(collection.selection.getSelectedKeys()).toEqual(["a"]);
  });

  it("reports selected items", () => {
    const collection = createCollection([item("a"), item("b")], undefined, ["b"]);
    expect(collection.selection.isSelected("b")).toBe(true);
    expect(collection.selection.isItemSelected(item("a"))).toBe(false);
    expect(collection.selection.getSelectedItems()).toEqual([item("b")]);
  });

  it("supports bigint keys like React", () => {
    const collection = createCollection([item(1n), item(2n)]);
    collection.selection.select(2n);
    expect(collection.selection.getSelectedKeys()).toEqual([2n]);
    collection.mutation.remove(1n);
    expect(collection.query.has(2n)).toBe(true);
  });
});

describe("selection key-set semantics", () => {
  it("initial keys are deduplicated and pruned of missing keys", () => {
    const store = createListStore([item("a"), item("b")]);
    const selection = createSelection(store, undefined, ["a", "a", "missing", "b"]);
    expect(selection.getSelectedKeys()).toEqual(["a", "b"]);
  });

  it("initial keys via options object are also deduplicated", () => {
    const store = createListStore([item("a")]);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a", "a"],
      autoPrune: false,
    });
    expect(selection.getSelectedKeys()).toEqual(["a"]);
  });

  it("select deduplicates and ignores missing keys", () => {
    const collection = createCollection([item("a"), item("b")]);
    collection.selection.select("a", "a", "missing", "b");
    expect(collection.selection.getSelectedKeys()).toEqual(["a", "b"]);
  });

  it("re-selecting already-selected keys is a no-op (stable ref, no notify)", () => {
    const collection = createCollection([item("a"), item("b")], undefined, ["a"]);
    const fn = vi.fn();
    collection.selection.subscribe(fn);
    const before = collection.selection.getSnapshot();
    collection.selection.select("a");
    collection.selection.select();
    expect(collection.selection.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("setSelectedKeys prunes missing keys and deduplicates", () => {
    const collection = createCollection([item("a"), item("b")]);
    collection.selection.setSelectedKeys(["b", "b", "missing", "a"]);
    expect(collection.selection.getSelectedKeys()).toEqual(["b", "a"]);
  });

  it("deselect/toggle/clear with nothing to change are no-ops", () => {
    const collection = createCollection([item("a")]);
    const fn = vi.fn();
    collection.selection.subscribe(fn);
    const before = collection.selection.getSnapshot();
    collection.selection.deselect("missing");
    collection.selection.deselect();
    collection.selection.toggle("missing");
    collection.selection.clear();
    expect(collection.selection.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("toggle adds then removes; toggling same key twice in one call cancels", () => {
    const collection = createCollection([item("a")]);
    collection.selection.toggle("a", "a");
    expect(collection.selection.getSelectedKeys()).toEqual([]);
    collection.selection.toggle("a");
    expect(collection.selection.getSelectedKeys()).toEqual(["a"]);
  });

  it("getSelectedKeys === getSnapshot (same reference)", () => {
    const collection = createCollection([item("a")], undefined, ["a"]);
    expect(collection.selection.getSelectedKeys()).toBe(collection.selection.getSnapshot());
  });

  it("unsubscribe stops selection notifications", () => {
    const collection = createCollection([item("a")]);
    const fn = vi.fn();
    const off = collection.selection.subscribe(fn);
    off();
    collection.selection.select("a");
    expect(fn).not.toHaveBeenCalled();
  });

  it("dispose is idempotent, including with autoPrune:false", () => {
    const store = createListStore([item("a")]);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a"],
      autoPrune: false,
    });
    expect(() => {
      selection.dispose();
      selection.dispose();
    }).not.toThrow();
  });
});

describe("selection queries", () => {
  it("getSelectedItems returns items in source order, not selection order", () => {
    const collection = createCollection([item("a"), item("b"), item("c")]);
    collection.selection.select("c", "a");
    expect(collection.selection.getSelectedItems()).toEqual([item("a"), item("c")]);
  });

  it("isItemSelected is true for a selected item, false otherwise", () => {
    const collection = createCollection([item("a"), item("b")], undefined, ["a"]);
    expect(collection.selection.isItemSelected(item("a"))).toBe(true);
    expect(collection.selection.isItemSelected(item("b"))).toBe(false);
    expect(collection.selection.isItemSelected(item("missing"))).toBe(false);
  });

  it("isSelected is false for a stale key held with autoPrune:false", () => {
    const store = createListStore([item("a")]);
    const mutation = createMutation(store);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a"],
      autoPrune: false,
    });
    mutation.remove("a");
    // Key is still in the snapshot until prune(), but it is not available.
    expect(selection.getSelectedKeys()).toEqual(["a"]);
    expect(selection.isSelected("a")).toBe(false);
    expect(selection.isItemSelected(item("a"))).toBe(false);
    expect(selection.getSelectedItems()).toEqual([]);
  });

  it("deselect removes a stale selected key even with autoPrune:false", () => {
    const store = createListStore([item("a"), item("b")]);
    const mutation = createMutation(store);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a", "b"],
      autoPrune: false,
    });
    mutation.remove("a");
    selection.deselect("a");
    expect(selection.getSelectedKeys()).toEqual(["b"]);
  });

  it("toggle removes a stale selected key even with autoPrune:false", () => {
    const store = createListStore([item("a")]);
    const mutation = createMutation(store);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a"],
      autoPrune: false,
    });
    mutation.remove("a");
    selection.toggle("a");
    expect(selection.getSelectedKeys()).toEqual([]);
  });
});

describe("selection with custom getKey", () => {
  it("works over arbitrary item types", () => {
    type Todo = { key: string };
    const store = createListStore<Todo>([{ key: "1" }, { key: "2" }]);
    const selection = createSelection(store, (t) => t.key, ["2"]);
    expect(selection.isSelected("2")).toBe(true);
    expect(selection.getSelectedItems()).toEqual([{ key: "2" }]);
    selection.selectAll();
    expect(selection.getSelectedKeys()).toEqual(["1", "2"]);
  });

  it("selectAll on empty source selects nothing and does not notify", () => {
    const selection = createSelection(createListStore<Item>([]));
    const fn = vi.fn();
    selection.subscribe(fn);
    selection.selectAll();
    expect(selection.getSelectedKeys()).toEqual([]);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("selection auto-pruning", () => {
  it("autoPrune:false does not subscribe; prune() is manual", () => {
    const store = createListStore([item("a"), item("b")]);
    const mutation = createMutation(store);
    const selection = createSelection(store, undefined, {
      initialKeys: ["a"],
      autoPrune: false,
    });

    mutation.remove("a");
    expect(selection.getSelectedKeys()).toEqual(["a"]); // stale until pruned

    selection.prune();
    expect(selection.getSelectedKeys()).toEqual([]);
    selection.dispose(); // safe no-op
  });

  it("auto-prunes by default; dispose() stops pruning", () => {
    const store = createListStore([item("a"), item("b")]);
    const mutation = createMutation(store);
    const selection = createSelection(store, undefined, ["a"]);

    mutation.remove("a");
    expect(selection.getSelectedKeys()).toEqual([]);
    selection.dispose();

    mutation.append(item("a"));
    selection.select("a");
    mutation.remove("a");
    expect(selection.getSelectedKeys()).toEqual(["a"]); // disposed: no pruning
  });

  it("re-submitting same keys in another order is a no-op (stable ref, no notify)", () => {
    const collection = createCollection([item("a"), item("b")], undefined, ["a", "b"]);
    const fn = vi.fn();
    collection.selection.subscribe(fn);
    const before = collection.selection.getSnapshot();

    collection.selection.setSelectedKeys(["b", "a"]);

    expect(collection.selection.getSnapshot()).toBe(before);
    expect(collection.selection.getSnapshot()).toEqual(["a", "b"]);
    expect(fn).not.toHaveBeenCalled();
    collection.dispose();
  });
});
