import { describe, expect, it } from "vitest";
import * as barrel from "../src/index";
import * as collection from "../src/collection";
import * as key from "../src/key";
import * as list from "../src/list";
import * as mutation from "../src/mutation";
import * as query from "../src/query";
import * as reorder from "../src/reorder";
import * as selection from "../src/selection";
import * as store from "../src/store";

describe("barrel (src/index.ts)", () => {
  it("re-exports every runtime value from the subpath modules", () => {
    const expected = {
      ...store,
      ...key,
      ...list,
      ...mutation,
      ...query,
      ...reorder,
      ...selection,
      ...collection,
    };
    expect(Object.keys(barrel).sort()).toEqual(Object.keys(expected).sort());
    for (const name of Object.keys(expected)) {
      expect(barrel[name as keyof typeof barrel]).toBe(expected[name as keyof typeof expected]);
    }
  });

  it("exports factories and classes as functions", () => {
    for (const value of [
      barrel.Store,
      barrel.createStore,
      barrel.defaultGetKey,
      barrel.sameKey,
      barrel.uniqueKeys,
      barrel.indexOfKey,
      barrel.itemByKey,
      barrel.createListStore,
      barrel.updateList,
      barrel.sameList,
      barrel.isEmpty,
      barrel.createMutation,
      barrel.createQuery,
      barrel.createReorder,
      barrel.createSelection,
      barrel.Collection,
      barrel.createCollection,
    ]) {
      expect(typeof value).toBe("function");
    }
  });
});
