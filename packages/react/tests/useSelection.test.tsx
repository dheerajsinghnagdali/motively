import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createListStore, createMutation } from "@motively/core";
import { useSelection } from "../src/index";

describe("useSelection", () => {
  it("creates a selection over the given source with reactive keys", () => {
    const store = createListStore([{ id: "a" }, { id: "b" }]);
    const mutation = createMutation(store);
    const { result } = renderHook(() => useSelection(store, undefined, ["a"]));

    expect(result.current.selectedKeys).toEqual(["a"]);

    act(() => result.current.select("b"));
    expect(result.current.selectedKeys).toEqual(["a", "b"]);

    // Auto-pruning still tracks the source.
    act(() => mutation.remove("a"));
    expect(result.current.selectedKeys).toEqual(["b"]);
  });
});
