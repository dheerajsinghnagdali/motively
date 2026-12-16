# @motively/core

Framework-agnostic array state utilities. Capabilities are opt-in: take only
what you need, by subpath import or by factory. Nothing is constructed,
subscribed, or shipped for capabilities you don't use.

| Entry                       | Ships                            | Depends on (port only)   |
| --------------------------- | -------------------------------- | ------------------------ |
| `@motively/core/mutation`   | `createMutation`                 | `ListStore` (read+write) |
| `@motively/core/query`      | `createQuery`                    | `ListSource` (read-only) |
| `@motively/core/reorder`    | `createReorder`                  | `ListStore` (read+write) |
| `@motively/core/selection`  | `createSelection`                | `ListSource` (read-only) |
| `@motively/core/store`      | `Store`, `createStore`           | —                        |
| `@motively/core/list`       | `createListStore`, `updateList`  | `Store`                  |
| `@motively/core/collection` | `Collection`, `createCollection` | composition of the above |
| `@motively/core`            | all of the above (convenience)   | —                        |

## To-do list: mutation only

```ts
import { createListStore } from "@motively/core/list";
import { createMutation } from "@motively/core/mutation";

type Todo = { key: string; title: string };
const todos = createListStore<Todo>([{ key: "1", title: "Buy milk" }]);
const mutation = createMutation(todos, (t) => t.key); // any T, any key field

mutation.append({ key: "2", title: "Read" });
mutation.remove("1");
// No selection store, no pruning subscription, no reorder/query code.
```

Add capabilities à la carte over the same store:

```ts
import { createQuery } from "@motively/core/query";
import { createSelection } from "@motively/core/selection";

const query = createQuery(todos, (t) => t.key);
const selection = createSelection(todos, (t) => t.key, {
  initialKeys: ["2"],
  autoPrune: true, // default; set false and call selection.prune() yourself
});
selection.dispose(); // stop auto-pruning
```

## `createCollection` options overload

```ts
import { createCollection } from "@motively/core/collection";

const list = createCollection(items, {
  getKey: (t) => t.key,
  mutation: true,
  selection: ["1"], // presence enables selection; omit to exclude it
});
// list.reorder / list.query do not exist at runtime or in the type.
```

The positional `createCollection(items, getKey, initialSelectedKeys)` and
`Collection` class remain for backward compatibility (full bundle).

## Principles

- **High cohesion** — each module owns one capability and its state
  (selection's key store lives only in `selection`).
- **Loose coupling** — capabilities depend on narrow ports
  (`ListSource`/`ListStore`/`Observable`), never on `Collection`, each
  other, or a concrete `Store`. No inheritance base class.
- **No-op is free** — mutations that change nothing keep the previous
  snapshot reference and do not notify subscribers.

See root [README](../../README.md).
