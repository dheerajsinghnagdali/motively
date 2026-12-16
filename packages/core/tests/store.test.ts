import { describe, expect, it, vi } from "vitest";
import { Store, createStore } from "../src/store";

describe("Store", () => {
  it("exposes initial state via getSnapshot", () => {
    expect(createStore(42).getSnapshot()).toBe(42);
    expect(new Store("a").getSnapshot()).toBe("a");
  });

  it("getSnapshot returns stable reference until state changes", () => {
    const initial = { n: 1 };
    const store = createStore(initial);
    expect(store.getSnapshot()).toBe(initial);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
    const next = { n: 2 };
    store.setState(next);
    expect(store.getSnapshot()).toBe(next);
  });

  it("setState accepts a value or an updater function", () => {
    const store = createStore(1);
    store.setState(2);
    expect(store.getSnapshot()).toBe(2);
    store.setState((prev) => prev + 10);
    expect(store.getSnapshot()).toBe(12);
  });

  it("updater receives current state", () => {
    const store = createStore(["a"]);
    const seen: (readonly string[])[] = [];
    store.setState((prev) => {
      seen.push(prev);
      return [...prev, "b"];
    });
    expect(seen).toEqual([["a"]]);
    expect(store.getSnapshot()).toEqual(["a", "b"]);
  });

  it.each([
    ["same primitive", 1, 1],
    ["NaN (Object.is-equal)", Number.NaN, Number.NaN],
  ])("skips notification and keeps reference for %s", (_label, initial, next) => {
    const store = createStore(initial);
    const fn = vi.fn();
    store.subscribe(fn);
    store.setState(next);
    expect(fn).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toBe(initial);
  });

  it("treats +0 -> -0 as a change (Object.is semantics)", () => {
    const store = createStore(0);
    const fn = vi.fn();
    store.subscribe(fn);
    store.setState(-0);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(Object.is(store.getSnapshot(), -0)).toBe(true);
  });

  it("updater returning current state is a no-op", () => {
    const store = createStore(1);
    const fn = vi.fn();
    store.subscribe(fn);
    store.setState((prev) => prev);
    expect(fn).not.toHaveBeenCalled();
  });

  it("notifies every subscriber once per change, with new state visible", () => {
    const store = createStore(0);
    const seen: number[] = [];
    const a = vi.fn(() => seen.push(store.getSnapshot()));
    const b = vi.fn();
    store.subscribe(a);
    store.subscribe(b);
    store.setState(1);
    store.setState(2);
    expect(a).toHaveBeenCalledTimes(2);
    expect(b).toHaveBeenCalledTimes(2);
    expect(seen).toEqual([1, 2]);
  });

  it("listener is called with no arguments", () => {
    const store = createStore(0);
    const fn = vi.fn();
    store.subscribe(fn);
    store.setState(1);
    expect(fn.mock.calls[0]).toEqual([]);
  });

  it("unsubscribe stops notification for that listener only", () => {
    const store = createStore(0);
    const a = vi.fn();
    const b = vi.fn();
    const offA = store.subscribe(a);
    store.subscribe(b);
    offA();
    store.setState(1);
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
  });

  it("unsubscribe is idempotent", () => {
    const store = createStore(0);
    const fn = vi.fn();
    const off = store.subscribe(fn);
    off();
    expect(() => off()).not.toThrow();
    store.setState(1);
    expect(fn).not.toHaveBeenCalled();
  });

  it("subscribing does not call the listener immediately", () => {
    const store = createStore(0);
    const fn = vi.fn();
    store.subscribe(fn);
    expect(fn).not.toHaveBeenCalled();
  });

  it("methods work detached (external-store contract)", () => {
    const store = createStore(0);
    const { getSnapshot, subscribe, setState } = store;
    const fn = vi.fn();
    const off = subscribe(fn);
    setState(1);
    expect(getSnapshot()).toBe(1);
    expect(fn).toHaveBeenCalledTimes(1);
    off();
    setState(2);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("holds function values as state when wrapped (updater disambiguation)", () => {
    const fnValue = () => 1;
    const store = createStore<(() => number) | null>(null);
    store.setState(() => fnValue);
    expect(store.getSnapshot()).toBe(fnValue);
  });
});
