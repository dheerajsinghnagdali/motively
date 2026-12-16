import { describe, expect, it } from "vitest";
import { createListStore } from "../src/list";
import { createMutation } from "../src/mutation";
import { createQuery } from "../src/query";
import type { Item, Key } from "../src/key";
import type { Observable } from "../src/store";

const item = (id: Key): Item => ({ id });

describe("createQuery over a ListStore", () => {
  it("size reflects live list length", () => {
    const store = createListStore<Item>([item("a")]);
    const query = createQuery(store);
    const mutation = createMutation(store);
    expect(query.size).toBe(1);
    mutation.append(item("b"));
    expect(query.size).toBe(2);
    mutation.clear();
    expect(query.size).toBe(0);
  });

  it("getItem returns the item (same reference) or undefined", () => {
    const items = [item("a"), item("b")];
    const query = createQuery(createListStore<Item>(items));
    expect(query.getItem("a")).toBe(query.getItem("a"));
    expect(query.getItem("b")?.id).toBe("b");
    expect(query.getItem("missing")).toBeUndefined();
  });

  it("has reports membership, strictly by key type", () => {
    const query = createQuery(createListStore<Item>([item("1"), item(2n)]));
    expect(query.has("1")).toBe(true);
    expect(query.has(1)).toBe(false);
    expect(query.has(2n)).toBe(true);
    expect(query.has(2)).toBe(false);
    expect(query.has("missing")).toBe(false);
  });

  it("empty source: size 0, getItem undefined, has false", () => {
    const query = createQuery(createListStore<Item>([]));
    expect(query.size).toBe(0);
    expect(query.getItem("a")).toBeUndefined();
    expect(query.has("a")).toBe(false);
  });

  it("duplicate keys: getItem returns first match", () => {
    const first = item("a");
    const query = createQuery(createListStore<Item>([first, item("a")]));
    expect(query.getItem("a")).toBe(first);
  });

  it("exposes no mutating surface", () => {
    const query = createQuery(createListStore<Item>([]));
    expect(Object.keys(query).sort()).toEqual(["getItem", "has", "size"]);
  });
});

describe("createQuery over any Observable (read port only)", () => {
  it("works over a hand-rolled observable with no subscribe side effects", () => {
    let items = [item("a")];
    const source: Observable<readonly Item[]> = {
      getSnapshot: () => items,
      subscribe: () => () => {},
    };
    const query = createQuery(source);
    expect(query.size).toBe(1);
    items = [item("a"), item("b")];
    expect(query.size).toBe(2);
    expect(query.getItem("b")).toEqual(item("b"));
  });

  it("custom getKey over arbitrary items", () => {
    const store = createListStore([{ slug: "hi" }]);
    const query = createQuery(store, (t) => t.slug);
    expect(query.has("hi")).toBe(true);
    expect(query.getItem("hi")).toEqual({ slug: "hi" });
    expect(query.has("bye")).toBe(false);
  });
});
