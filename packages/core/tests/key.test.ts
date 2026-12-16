import { describe, expect, it } from "vitest";
import { defaultGetKey, indexOfKey, itemByKey, sameKey, uniqueKeys, type Key } from "../src/key";
import type { Item } from "../src/key";

const item = (id: Key): Item => ({ id });
const byName = (t: { name: string }): Key => t.name;

describe("defaultGetKey", () => {
  it("returns item.id for string, number, bigint ids", () => {
    expect(defaultGetKey(item("a"))).toBe("a");
    expect(defaultGetKey(item(1))).toBe(1);
    expect(defaultGetKey(item(1n))).toBe(1n);
  });
});

describe("sameKey", () => {
  it("is Object.is equality across key types", () => {
    expect(sameKey("a", "a")).toBe(true);
    expect(sameKey(1, 1)).toBe(true);
    expect(sameKey(1n, 1n)).toBe(true);
    expect(sameKey("a", "b")).toBe(false);
  });

  it("distinguishes keys that only look alike", () => {
    expect(sameKey(1, "1")).toBe(false);
    expect(sameKey(1n, 1)).toBe(false);
    expect(sameKey(1n, "1")).toBe(false);
  });

  it("follows Object.is for NaN and signed zero", () => {
    expect(sameKey(Number.NaN, Number.NaN)).toBe(true);
    expect(sameKey(0, -0)).toBe(false);
  });
});

describe("uniqueKeys", () => {
  it("deduplicates preserving first-occurrence order", () => {
    expect(uniqueKeys(["b", "a", "b", "c", "a"])).toEqual(["b", "a", "c"]);
  });

  it("keeps distinct key types that look alike", () => {
    expect(uniqueKeys([1, "1", 1n, 1, "1"])).toEqual([1, "1", 1n]);
  });

  it("empty input gives empty output", () => {
    expect(uniqueKeys([])).toEqual([]);
  });

  it("returns a new array, input untouched", () => {
    const input = ["a", "b"];
    const out = uniqueKeys(input);
    expect(out).toEqual(["a", "b"]);
    expect(out).not.toBe(input);
    expect(input).toEqual(["a", "b"]);
  });
});

describe("indexOfKey", () => {
  const items = [item("a"), item("b"), item("c")];

  it("finds index by key", () => {
    expect(indexOfKey(items, defaultGetKey, "b")).toBe(1);
    expect(indexOfKey(items, defaultGetKey, "a")).toBe(0);
  });

  it("returns -1 for missing key and for empty list", () => {
    expect(indexOfKey(items, defaultGetKey, "z")).toBe(-1);
    expect(indexOfKey([], defaultGetKey, "a")).toBe(-1);
  });

  it("matches strictly: number key does not match string id", () => {
    expect(indexOfKey(items, defaultGetKey, 1)).toBe(-1);
  });

  it("returns first match for duplicate keys", () => {
    expect(indexOfKey([item("a"), item("a")], defaultGetKey, "a")).toBe(0);
  });

  it("supports custom getKey over arbitrary items", () => {
    const todos = [{ name: "buy" }, { name: "read" }];
    expect(indexOfKey(todos, byName, "read")).toBe(1);
    expect(indexOfKey(todos, byName, "ship")).toBe(-1);
  });
});

describe("itemByKey", () => {
  const items = [item("a"), item("b")];

  it("returns the matching item (same reference)", () => {
    expect(itemByKey(items, defaultGetKey, "b")).toBe(items[1]);
  });

  it("returns undefined for missing key / empty list", () => {
    expect(itemByKey(items, defaultGetKey, "z")).toBeUndefined();
    expect(itemByKey([], defaultGetKey, "a")).toBeUndefined();
  });

  it("supports custom getKey", () => {
    const todos = [{ name: "buy" }];
    expect(itemByKey(todos, byName, "buy")).toBe(todos[0]);
    expect(itemByKey(todos, byName, "read")).toBeUndefined();
  });
});
