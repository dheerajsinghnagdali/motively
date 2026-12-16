import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createListStore, createMutation } from "@motively/core";
import { useQuery } from "../src/index";

describe("useQuery", () => {
  it("creates a query over the given source with reactive items", () => {
    const store = createListStore([{ id: "a" }]);
    const mutation = createMutation(store);
    const { result } = renderHook(() => useQuery(store));

    expect(result.current.items).toEqual([{ id: "a" }]);
    expect(result.current.size).toBe(1);
    expect(result.current.has("a")).toBe(true);
    expect(result.current.getItem("missing")).toBeUndefined();

    act(() => mutation.append({ id: "b" }));

    expect(result.current.items).toEqual([{ id: "a" }, { id: "b" }]);
    expect(result.current.size).toBe(2);
  });
});
