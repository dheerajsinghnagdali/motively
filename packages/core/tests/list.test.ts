import { describe, expect, it, vi } from "vitest";
import {
  createListStore,
  isEmpty,
  sameList,
  updateList,
  type Equals,
  type Item,
} from "../src/index";

const item = (id: Item["id"]): Item => ({ id });
const ids = (items: readonly Item[]): Item["id"][] => items.map((entry) => entry.id);
const byId: Equals<Item> = (a, b) => a.id === b.id;

describe("isEmpty", () => {
  it("is the single emptiness check for lists", () => {
    expect(isEmpty([])).toBe(true);
    expect(isEmpty([item("a")])).toBe(false);
    expect(isEmpty(["a", "b"])).toBe(false);
  });
});

describe("createListStore", () => {
  it("defaults to empty list", () => {
    expect(createListStore().getSnapshot()).toEqual([]);
  });

  it("copies initial array: mutating the argument afterwards does not leak in", () => {
    const initial = [item("a")];
    const store = createListStore(initial);
    initial.push(item("b"));
    expect(ids(store.getSnapshot())).toEqual(["a"]);
    expect(store.getSnapshot()).not.toBe(initial);
  });

  it("snapshot is stable until a change occurs", () => {
    const store = createListStore([item("a")]);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });
});

describe("updateList", () => {
  it("applies updater and notifies once with a new snapshot", () => {
    const store = createListStore([item("a")]);
    const fn = vi.fn();
    store.subscribe(fn);
    updateList(store, (items) => [...items, item("b")]);
    expect(ids(store.getSnapshot())).toEqual(["a", "b"]);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("element-identical result is dropped: stable ref, no notify", () => {
    const store = createListStore([item("a"), item("b")]);
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    updateList(store, (items) => [...items]);
    updateList(store, (items) => items);
    expect(store.getSnapshot()).toBe(before);
    expect(fn).not.toHaveBeenCalled();
  });

  it("reordered result is a real change (ordered equality)", () => {
    const store = createListStore([item("a"), item("b")]);
    const fn = vi.fn();
    store.subscribe(fn);
    const before = store.getSnapshot();
    updateList(store, (items) => [items[1] as Item, items[0] as Item]);
    expect(store.getSnapshot()).not.toBe(before);
    expect(ids(store.getSnapshot())).toEqual(["b", "a"]);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("store owns a copy: mutating updater's returned array afterwards does not leak in", () => {
    const store = createListStore([item("a")]);
    const next = [item("x")];
    updateList(store, () => next);
    next.push(item("y"));
    expect(ids(store.getSnapshot())).toEqual(["x"]);
  });

  it("updater receives the current snapshot reference", () => {
    const store = createListStore([item("a")]);
    const before = store.getSnapshot();
    let seen: readonly Item[] | undefined;
    updateList(store, (items) => {
      seen = items;
      return items;
    });
    expect(seen).toBe(before);
  });
});

describe("sameList", () => {
  it("ordered by default: order and element identity matter", () => {
    const a = item("a");
    const b = item("b");
    expect(sameList([a, b], [a, b])).toBe(true);
    expect(sameList([item("a"), item("b")], [item("b"), item("a")])).toBe(false);
    expect(sameList([item("a")], [item("a")])).toBe(false); // different references
    expect(sameList([], [])).toBe(true);
    expect(sameList([item("a")], [])).toBe(false);
  });

  it("unordered mode is Set equality: order ignored, duplicates collapse", () => {
    expect(sameList(["a", "b"], ["b", "a"], { ordered: false })).toBe(true);
    expect(sameList(["a", "b"], ["b", "c"], { ordered: false })).toBe(false);
    expect(sameList(["a", "a", "b"], ["b", "a", "a"], { ordered: false })).toBe(true);
    expect(sameList(["a", "a", "b"], ["a", "b", "b"], { ordered: false })).toBe(true);
    expect(sameList(["a", "a"], ["a"], { ordered: false })).toBe(true);
    expect(sameList([], [], { ordered: false })).toBe(true);
  });

  it("custom equals applies in both modes (e.g. items compared by id)", () => {
    expect(sameList([item("a"), item("b")], [item("a"), item("b")], { equals: byId })).toBe(true);
    expect(sameList([item("a"), item("b")], [item("b"), item("a")], { equals: byId })).toBe(false);
    expect(
      sameList([item("a"), item("b")], [item("b"), item("a")], { equals: byId, ordered: false }),
    ).toBe(true);
    // Same set semantics under custom equals: duplicates collapse.
    expect(sameList([item("a"), item("a")], [item("a")], { equals: byId, ordered: false })).toBe(
      true,
    );
    expect(sameList([item("a")], [item("b")], { equals: byId, ordered: false })).toBe(false);
  });

  it("identical reference is equal even if equals would say no", () => {
    const items = [item("a")];
    expect(sameList(items, items, { equals: () => false })).toBe(true);
  });

  it("NaN elements are Object.is-equal when ordered", () => {
    expect(sameList([Number.NaN], [Number.NaN])).toBe(true);
  });
});
