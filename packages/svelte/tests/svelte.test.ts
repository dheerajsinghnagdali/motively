import { describe, expect, it, vi } from "vitest";
import { createStore } from "@motively/core";
import { toSvelteStore } from "../src/index";

describe("toSvelteStore", () => {
  it("emits current value then updates (Svelte contract)", () => {
    const store = createStore(0);
    const s = toSvelteStore(store);
    const fn = vi.fn();
    const unsub = s.subscribe(fn);
    expect(fn).toHaveBeenCalledWith(0);
    store.setState(1);
    expect(fn).toHaveBeenLastCalledWith(1);
    unsub();
    store.setState(2);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
