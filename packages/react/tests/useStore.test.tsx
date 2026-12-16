import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createCollection } from "@motively/core";
import { useStore } from "../src/index";

describe("useStore", () => {
  it("reads and updates a collection", () => {
    const collection = createCollection([{ id: "a" }, { id: "b" }]);
    const { result } = renderHook(() => useStore(collection));

    expect(result.current).toEqual([{ id: "a" }, { id: "b" }]);
    act(() => collection.mutation.remove("a"));
    expect(result.current).toEqual([{ id: "b" }]);
  });
});
