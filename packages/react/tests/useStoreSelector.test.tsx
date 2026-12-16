import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createCollection } from "@motively/core";
import { useStoreSelector } from "../src/index";

describe("useStoreSelector", () => {
  it("re-renders only when the selected slice changes", () => {
    const collection = createCollection([{ id: "a" }, { id: "b" }]);
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useStoreSelector(collection, (items) => items.length);
    });

    expect(result.current).toBe(2);

    // Length unchanged: selected slice is Object.is-equal, no re-render.
    const rendersBefore = renders;
    act(() => collection.mutation.replace("a", { id: "a2" }));
    expect(result.current).toBe(2);
    expect(renders).toBe(rendersBefore);

    act(() => collection.mutation.append({ id: "c" }));
    expect(result.current).toBe(3);

    collection.dispose();
  });
});
