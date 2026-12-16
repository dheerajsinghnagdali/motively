import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCollection } from "../src/index";

describe("useCollection", () => {
  it("creates a collection once and exposes reactive items + flattened methods", () => {
    const { result, rerender } = renderHook(() => useCollection([{ id: "a" }]));

    expect(result.current.items).toEqual([{ id: "a" }]);
    expect("collection" in result.current).toBe(false);
    const { append } = result.current;

    act(() => append({ id: "b" }));
    expect(result.current.items).toEqual([{ id: "a" }, { id: "b" }]);

    rerender();
    expect(result.current.append).toBe(append);
  });
});
