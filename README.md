<p align="center">
  <img src="assets/icon-512x512.png" width="96" height="96" alt="Motively logo" />
</p>

# Motively

Framework-agnostic utility library for common UI **array** state operations.

Motively provides small, composable, type-safe primitives for operations apps do constantly: add/remove/update/move array items, manage selection, and sync that state to any UI framework.

## Why

- **Framework-agnostic core** — vanilla TS, no runtime deps.
- **Array-only model** — items and selection are arrays. No object or Set-based state.
- **Key-based API** — operations identify items by keys, never by indexes. Items are objects with an `id` by default, and `Key` mirrors React's key type: `string | number | bigint`.
- **Opt-in capabilities** — `createMutation`/`createQuery`/`createReorder`/`createSelection` are standalone factories, also available as subpath imports (`@motively/core/mutation`, …). Unused capabilities are not constructed, subscribed, or shipped. `Collection` is an optional convenience composition, not a requirement.
- **Loose coupling** — each capability depends only on a narrow port (`ListSource` read-only, `ListStore` read+write, `Observable`), never on `Collection`, each other, or the concrete `Store`. No inheritance hierarchy.
- **Any item type** — `GetKey<T>` is unconstrained; supply `getKey` for items without `id`.
- **Predictable** — immutable updates, stable snapshots, notify-on-change.
- **React-ready** — adapters built around `useSyncExternalStore`-style contracts.

## Packages

| Package             | Purpose                                                |
| ------------------- | ------------------------------------------------------ |
| `@motively/core`    | Observable `Store`, `Collection`, operation categories |
| `@motively/react`   | React hook (`useStore`) via `useSyncExternalStore`     |
| `@motively/svelte`  | Svelte store-contract adapter (`$store`)               |
| `@motively/angular` | Angular interop helpers (`watchStore`/`snapshot`)      |

## Install

```sh
pnpm add @motively/core
# + framework adapter
pnpm add @motively/react
```

## Core architecture

`Store<T>` is the only observable primitive. Capabilities are independent factories over narrow ports: `Query`/`Selection` take a read-only `ListSource<T>`, `Mutation`/`Reorder` take a `ListStore<T>` (read+write). They never reference `Collection` or each other. Import a capability by subpath to ship only that code, or use `createCollection(items, options)` to build exactly the capabilities you list.

```ts
// To-do list: mutation only — no selection/reorder/query code shipped.
import { createListStore } from "@motively/core/list";
import { createMutation } from "@motively/core/mutation";

type Todo = { key: string; title: string };
const todos = createListStore<Todo>([{ key: "1", title: "A" }]);
const mutation = createMutation(todos, (t) => t.key);
mutation.append({ key: "2", title: "B" });
mutation.remove("1");
```

Full bundle (backward compatible):

```ts
import { createCollection } from "@motively/core";

const list = createCollection(
  [
    { id: "1", name: "A" },
    { id: "2", name: "B" },
  ],
  (item) => item.id,
  ["1"],
);

list.mutation.append({ id: "3", name: "C" });
list.mutation.remove("1"); // selection is pruned automatically
list.reorder.moveToStart("3");
list.selection.toggle("2");
list.query.getItem("2");
```

Operation categories:

- `mutation` — `insertBefore`, `insertAfter`, `append`, `prepend`, `remove`, `replace`, `update`, `clear`
- `selection` — `setSelectedKeys`, `select`, `deselect`, `toggle`, `selectAll`, `clear`, `getSelectedItems`, `isSelected`
- `reorder` — `moveBefore`, `moveAfter`, `moveKeysBefore`, `moveKeysAfter`, `moveToStart`, `moveToEnd`, `swap`
- `query` — `getItem`, `has`, `size`

## React

```tsx
import { createCollection } from "@motively/core";
import { useStore } from "@motively/react";

const todos = createCollection([{ id: "ship", label: "Ship" }]);

export function App() {
  const items = useStore(todos);
  return <button onClick={() => todos.mutation.remove("ship")}>{items.length}</button>;
}
```

## Svelte

```svelte
<script>
  import { createCollection } from "@motively/core";
  import { toSvelteStore } from "@motively/svelte";
  const collection = createCollection([{ id: "a", label: "A" }]);
  const items = toSvelteStore(collection);
</script>
<div>{$items.length}</div>
```

## Vanilla

```ts
import { createStore } from "@motively/core";
const count = createStore(0);
const unsub = count.subscribe(() => console.log(count.getSnapshot()));
count.setState((n) => n + 1);
unsub();
```

## Development (pnpm monorepo)

```sh
pnpm bootstrap # install + full check
```

Uses pnpm workspaces (`packages/*`), tsdown, oxlint, oxfmt, Vitest, knip, husky, commitlint, lint-staged.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Conventional Commits required.

## License

[MIT](./LICENSE)
