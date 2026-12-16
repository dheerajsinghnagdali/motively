import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createListStore } from "@motively/core";
import { useMutation } from "../src/index";

describe("useMutation", () => {
  it("creates a mutation over the given list store with reactive items", () => {
    const store = createListStore([{ id: "a" }]);
    const { result } = renderHook(() => useMutation(store));

    expect(result.current.items).toEqual([{ id: "a" }]);

    act(() => result.current.append({ id: "b" }));

    expect(result.current.items).toEqual([{ id: "a" }, { id: "b" }]);
    expect(store.getSnapshot()).toEqual([{ id: "a" }, { id: "b" }]);
  });
});
