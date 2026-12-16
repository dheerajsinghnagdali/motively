import { useEffect, useState } from "react";
import {
  createSelection,
  type GetKey,
  type Key,
  type ListSource,
  type Selection,
  type SelectionOptions,
} from "@motively/core";
import { useStore } from "./useStore";

type UseSelectionResult<T> = {
  selectedKeys: readonly Key[];
  getSelectedItems: Selection<T>["getSelectedItems"];
  setSelectedKeys: Selection<T>["setSelectedKeys"];
  select: Selection<T>["select"];
  deselect: Selection<T>["deselect"];
  toggle: Selection<T>["toggle"];
  selectAll: Selection<T>["selectAll"];
  clear: Selection<T>["clear"];
  isSelected: Selection<T>["isSelected"];
  isItemSelected: Selection<T>["isItemSelected"];
  prune: Selection<T>["prune"];
};

/**
 * Creates a `Selection` once over the given source; exposes reactive
 * selected keys + its flattened methods. Disposed on unmount.
 */
export function useSelection<T>(
  source: ListSource<T>,
  getKey?: GetKey<T>,
  initialKeysOrOptions: readonly Key[] | SelectionOptions = [],
): UseSelectionResult<T> {
  const [selection] = useState(() => createSelection(source, getKey, initialKeysOrOptions));
  const selectedKeys = useStore(selection);

  useEffect(() => () => selection.dispose(), [selection]);

  return {
    selectedKeys,
    getSelectedItems: selection.getSelectedItems,
    setSelectedKeys: selection.setSelectedKeys,
    select: selection.select,
    deselect: selection.deselect,
    toggle: selection.toggle,
    selectAll: selection.selectAll,
    clear: selection.clear,
    isSelected: selection.isSelected,
    isItemSelected: selection.isItemSelected,
    prune: selection.prune,
  };
}
