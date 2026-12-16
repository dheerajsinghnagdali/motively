import { describe, expect, it, vi } from "vitest";
import { createStore } from "@motively/core";
import { snapshot, watchStore } from "../src/index";

describe("angular adapter", () => {
  it("snapshot reads current value", () => {
    const store = createStore(1);
    const get = snapshot(store);
    expect(get()).toBe(1);
    store.setState(2);
    expect(get()).toBe(2);
  });

  it("watchStore emits current then updates", () => {
    const store = createStore("a");
    const fn = vi.fn();
    const stop = watchStore(store, fn);
    expect(fn).toHaveBeenCalledWith("a");
    store.setState("b");
    expect(fn).toHaveBeenLastCalledWith("b");
    stop();
  });
});
