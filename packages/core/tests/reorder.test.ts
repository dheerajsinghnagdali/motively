import { describe, expect, it, vi } from "vitest";
import { createListStore } from "../src/list";
import { createReorder, type Reorder } from "../src/reorder";
import type { Item, Key } from "../src/key";

const item = (id: Key): Item => ({ id });
const ids = (items: readonly Item[]): Key[] => items.map((entry) => entry.id);
const setup = (initial: readonly Item[] = [item("a"), item("b"), item("c"), item("d")]) => {
  const store = createListStore<Item>(initial);
  return { store, reorder: createReorder(store) };
};

const expectNoOp = (
  store: ReturnType<typeof setup>["store"],
  act: (r: Reorder<Item>) => void,
): void => {
  const fn = vi.fn();
  store.subscribe(fn);
  const before = store.getSnapshot();
  act(createReorder(store));
  expect(store.getSnapshot()).toBe(before);
  expect(fn).not.toHaveBeenCalled();
};

describe("moveBefore / moveAfter", () => {
  it("moveBefore moves item before target", () => {
    const { store, reorder } = setup();
    reorder.moveBefore("d", "b");
    expect(ids(store.getSnapshot())).toEqual(["a", "d", "b", "c"]);
  });

  it("moveAfter moves item after target, including past later items", () => {
    const { store, reorder } = setup();
    reorder.moveAfter("a", "c");
    expect(ids(store.getSnapshot())).toEqual(["b", "c", "a", "d"]);
  });

  it.each([
    ["already immediately before target", (r: Reorder<Item>) => r.moveBefore("b", "c")],
    ["already immediately after target", (r: Reorder<Item>) => r.moveAfter("c", "b")],
    ["key equals target (before)", (r: Reorder<Item>) => r.moveBefore("b", "b")],
    ["key equals target (after)", (r: Reorder<Item>) => r.moveAfter("b", "b")],
    ["missing moving key", (r: Reorder<Item>) => r.moveBefore("missing", "a")],
    ["missing target key", (r: Reorder<Item>) => r.moveAfter("a", "missing")],
  ])("no-op when %s", (_label, act) => {
    const { store } = setup();
    expectNoOp(store, (r: Reorder<Item>) => act(r));
  });
});

describe("moveKeysBefore / moveKeysAfter", () => {
  it("moves multiple keys, preserving their list order (not argument order)", () => {
    const { store, reorder } = setup();
    reorder.moveKeysAfter("d", "c", "a");
    expect(ids(store.getSnapshot())).toEqual(["b", "d", "a", "c"]);
  });

  it("moveKeysBefore inserts block before target", () => {
    const { store, reorder } = setup();
    reorder.moveKeysBefore("c", "d");
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "d", "c"]);
  });

  it("missing keys among moving keys are ignored, present ones move", () => {
    const { store, reorder } = setup();
    reorder.moveKeysBefore("d", "missing", "a");
    expect(ids(store.getSnapshot())).toEqual(["b", "c", "a", "d"]);
  });

  it.each([
    ["no keys", (r: Reorder<Item>) => r.moveKeysBefore("a")],
    ["no keys (after)", (r: Reorder<Item>) => r.moveKeysAfter("a")],
    ["all keys missing", (r: Reorder<Item>) => r.moveKeysBefore("a", "x", "y")],
    ["missing target", (r: Reorder<Item>) => r.moveKeysAfter("missing", "a")],
    ["target among moving keys", (r: Reorder<Item>) => r.moveKeysBefore("b", "a", "b")],
  ])("no-op when %s", (_label, act) => {
    const { store } = setup();
    expectNoOp(store, (r: Reorder<Item>) => act(r));
  });

  it("moving a block that is already in place is a no-op", () => {
    const { store } = setup();
    expectNoOp(store, (r: Reorder<Item>) => r.moveKeysBefore("c", "a", "b"));
  });
});

describe("moveToStart / moveToEnd", () => {
  it("moveToStart / moveToEnd relocate single item", () => {
    const { store, reorder } = setup();
    reorder.moveToEnd("a");
    expect(ids(store.getSnapshot())).toEqual(["b", "c", "d", "a"]);
    reorder.moveToStart("a");
    expect(ids(store.getSnapshot())).toEqual(["a", "b", "c", "d"]);
  });

  it.each([
    ["moveToStart on first item", (r: Reorder<Item>) => r.moveToStart("a")],
    ["moveToEnd on last item", (r: Reorder<Item>) => r.moveToEnd("d")],
    ["moveToStart missing key", (r: Reorder<Item>) => r.moveToStart("missing")],
    ["moveToEnd missing key", (r: Reorder<Item>) => r.moveToEnd("missing")],
  ])("no-op when %s", (_label, act) => {
    const { store } = setup();
    expectNoOp(store, (r: Reorder<Item>) => act(r));
  });

  it("single-item list: moveToStart/moveToEnd are no-ops", () => {
    const { store, reorder } = setup([item("a")]);
    expectNoOp(store, () => {
      reorder.moveToStart("a");
      reorder.moveToEnd("a");
    });
  });
});

describe("swap", () => {
  it("swaps positions of two keys, adjacent or not", () => {
    const { store, reorder } = setup();
    reorder.swap("a", "b");
    expect(ids(store.getSnapshot())).toEqual(["b", "a", "c", "d"]);
    reorder.swap("a", "d");
    expect(ids(store.getSnapshot())).toEqual(["b", "d", "c", "a"]);
  });

  it.each([
    ["same key twice", (r: Reorder<Item>) => r.swap("b", "b")],
    ["first key missing", (r: Reorder<Item>) => r.swap("missing", "a")],
    ["second key missing", (r: Reorder<Item>) => r.swap("a", "missing")],
    ["both keys missing", (r: Reorder<Item>) => r.swap("x", "y")],
  ])("no-op when %s", (_label, act) => {
    const { store } = setup();
    expectNoOp(store, (r: Reorder<Item>) => act(r));
  });
});

describe("reorder with custom getKey", () => {
  it("works over primitives with identity getKey", () => {
    const store = createListStore<string>(["a", "b", "c"]);
    const reorder = createReorder(store, (s) => s);
    reorder.moveToEnd("a");
    reorder.swap("a", "b");
    expect(store.getSnapshot()).toEqual(["a", "c", "b"]);
  });
});
