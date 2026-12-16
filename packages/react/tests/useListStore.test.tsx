import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useListStore } from "../src/index";

describe("useListStore", () => {
  it("creates a list store once and exposes reactive items + setState", () => {
    const { result, rerender } = renderHook(() => useListStore([{ id: "a" }]));

    expect(result.current.items).toEqual([{ id: "a" }]);
    expect("store" in result.current).toBe(false);
    const { setState } = result.current;

    act(() => setState([{ id: "a" }, { id: "b" }]));
    expect(result.current.items).toEqual([{ id: "a" }, { id: "b" }]);

    rerender();
    expect(result.current.setState).toBe(setState);
  });
});
