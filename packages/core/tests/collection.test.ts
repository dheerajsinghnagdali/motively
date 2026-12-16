import { describe, expect, it, vi } from "vitest";
import { Collection, createCollection, createQuery, type Item as BaseItem } from "../src/index";

type Item = BaseItem & { name?: string };
const item = (id: Item["id"]): Item => ({ id });

describe("collection composition", () => {
  it("composes mutation, query, reorder, and selection categories", () => {
    const collection = createCollection<Item>([item("a"), item("b")]);

    collection.mutation.append(item("c"));
    expect(collection.query.getItem("c")).toEqual(item("c"));
    expect(collection.query.size).toBe(3);

    collection.reorder.moveToStart("c");
    expect(collection.getItems().map((entry) => entry.id)).toEqual(["c", "a", "b"]);

    collection.selection.toggle("a");
    expect(collection.selection.getSelectedKeys()).toEqual(["a"]);
    expect(collection.selection.getSelectedItems()).toEqual([item("a")]);
  });

  it("prunes selection when selected item is removed", () => {
    const collection = createCollection<Item>([item("a"), item("b")], undefined, ["a"]);

    collection.mutation.remove("a");
    expect(collection.selection.getSelectedKeys()).toEqual([]);
  });

  it("selection exposes observable contract", () => {
    const collection = createCollection<Item>([item("a")]);
    const fn = vi.fn();

    collection.selection.subscribe(fn);
    collection.selection.select("a");

    expect(fn).toHaveBeenCalledTimes(1);
    expect(collection.selection.getSnapshot()).toEqual(["a"]);
  });

  it("dispose stops selection pruning", () => {
    const collection = createCollection<Item>([item("a")], undefined, ["a"]);
    collection.dispose();
    collection.mutation.remove("a");
    expect(collection.selection.getSelectedKeys()).toEqual(["a"]);
  });

  it("custom capabilities compose from the read port alone", () => {
    const collection = createCollection<Item>([item("a")]);
    const firstKey = createQuery(collection.store, collection.getKey);
    expect(firstKey.getItem("a")).toEqual(item("a"));
  });

  it("createCollection() with no args: empty, all legacy capabilities present", () => {
    const collection = createCollection<Item>();
    expect(collection.getItems()).toEqual([]);
    expect(collection.query.size).toBe(0);
    expect(collection.selection.getSelectedKeys()).toEqual([]);
    collection.mutation.append(item("a"));
    expect(collection.query.has("a")).toBe(true);
    collection.dispose();
  });

  it("Collection class directly: full bundle, custom getKey + initial keys", () => {
    const collection = new Collection<Item>([item("a")], (entry) => entry.id, ["a"]);
    expect(collection.selection.getSelectedKeys()).toEqual(["a"]);
    collection.dispose();
  });

  it("getItems() === getSnapshot(), and store snapshot matches", () => {
    const collection = createCollection<Item>([item("a")]);
    expect(collection.getItems()).toBe(collection.getSnapshot());
    expect(collection.store.getSnapshot()).toBe(collection.getSnapshot());
    collection.dispose();
  });

  it("subscribe delegates to store; unsubscribe stops notifications", () => {
    const collection = createCollection<Item>([item("a")]);
    const fn = vi.fn();
    const off = collection.subscribe(fn);
    collection.mutation.append(item("b"));
    off();
    collection.mutation.append(item("c"));
    expect(fn).toHaveBeenCalledTimes(1);
    collection.dispose();
  });
});

describe("collection.setItems", () => {
  it("replaces items and notifies", () => {
    const collection = createCollection<Item>([item("a")]);
    const fn = vi.fn();
    collection.subscribe(fn);
    collection.setItems([item("x"), item("y")]);
    expect(collection.getItems().map((entry) => entry.id)).toEqual(["x", "y"]);
    expect(fn).toHaveBeenCalledTimes(1);
    collection.dispose();
  });

  it("element-identical setItems is a no-op (stable ref, no notify)", () => {
    const items = [item("a"), item("b")];
    const collection = createCollection<Item>(items);
    const fn = vi.fn();
    collection.subscribe(fn);
    const before = collection.getSnapshot();
    collection.setItems([...items]);
    expect(collection.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
    collection.dispose();
  });

  it("copies input: later mutation of the argument does not leak in", () => {
    const collection = createCollection<Item>([]);
    const next = [item("x")];
    collection.setItems(next);
    next.push(item("y"));
    expect(collection.getItems().map((entry) => entry.id)).toEqual(["x"]);
    collection.dispose();
  });

  it("options-overload collection: setItems no-op also holds", () => {
    const items = [item("a")];
    const collection = createCollection(items, { mutation: true });
    const before = collection.getSnapshot();
    const fn = vi.fn();
    collection.subscribe(fn);
    collection.setItems([...items]);
    expect(collection.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe("createCollection(options) variants", () => {
  it("no capabilities requested: base only, dispose is safe", () => {
    const collection = createCollection([item("a")], {});
    expect("mutation" in collection).toBe(false);
    expect("selection" in collection).toBe(false);
    expect("reorder" in collection).toBe(false);
    expect("query" in collection).toBe(false);
    expect(() => collection.dispose()).not.toThrow();
    collection.setItems([item("b")]);
    expect(collection.getItems().map((entry) => entry.id)).toEqual(["b"]);
  });

  it("selection:false builds no selection, dispose safe", () => {
    const collection = createCollection([item("a")], {
      mutation: true,
      selection: false,
    });
    expect("selection" in collection).toBe(false);
    expect(collection.mutation).toBeDefined();
    expect(() => collection.dispose()).not.toThrow();
  });

  it("selection:{} builds an auto-pruning selection with no initial keys", () => {
    const collection = createCollection([item("a")], {
      mutation: true,
      selection: {},
    });
    expect(collection.selection?.getSelectedKeys()).toEqual([]);
    collection.selection?.select("a");
    collection.mutation.remove("a");
    expect(collection.selection?.getSelectedKeys()).toEqual([]);
    collection.dispose();
  });

  it("query-only collection: no mutation/selection exist", () => {
    const collection = createCollection([item("a")], { query: true });
    expect(collection.query?.getItem("a")).toEqual(item("a"));
    expect("mutation" in collection).toBe(false);
    expect("selection" in collection).toBe(false);
  });

  it("selection options honour autoPrune:false", () => {
    const collection = createCollection([item("a")], {
      mutation: true,
      selection: { initialKeys: ["a"], autoPrune: false },
    });
    collection.mutation?.remove("a");
    expect(collection.selection?.getSelectedKeys()).toEqual(["a"]);
    collection.dispose();
  });

  it("exposes a stable external-store snapshot across mutations", () => {
    const collection = createCollection<Item>([item("a"), item("b"), item("c")]);
    collection.mutation.remove("b");
    expect(collection.getSnapshot()).toEqual([item("a"), item("c")]);
    expect(collection.getSnapshot()).toBe(collection.getSnapshot());
    collection.dispose();
  });

  it("options getKey is honoured by built capabilities", () => {
    const collection = createCollection([{ key: "1" }], {
      getKey: (t) => t.key,
      mutation: true,
      selection: ["1"],
    });
    expect(collection.selection?.getSelectedKeys()).toEqual(["1"]);
    collection.mutation?.append({ key: "2" });
    expect(collection.getItems().map((t) => t.key)).toEqual(["1", "2"]);
    collection.dispose();
  });
});
