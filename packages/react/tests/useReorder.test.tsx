import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createListStore } from "@motively/core";
import { useReorder } from "../src/index";

describe("useReorder", () => {
  it("creates a reorder over the given list store with reactive items", () => {
    const store = createListStore([{ id: "a" }, { id: "b" }]);
    const { result } = renderHook(() => useReorder(store));

    act(() => result.current.moveToEnd("a"));

    expect(result.current.items).toEqual([{ id: "b" }, { id: "a" }]);
  });
});
