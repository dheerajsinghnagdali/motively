# @motively/react

React adapters for Motively. Uses `useSyncExternalStore`.

One hook per core component. Each hook creates its component once
internally and returns only the reactive snapshot plus that component's
methods, flattened — never the instance itself. `useStore` /
`useStoreSelector` remain for any raw observable.

```tsx
import { useCollection } from "@motively/react";

function App() {
  const { items, remove } = useCollection([{ id: "a" }, { id: "b" }]);
  return <button onClick={() => remove("a")}>{items.length}</button>;
}
```

À la carte over your own store:

```tsx
import { createListStore } from "@motively/core";
import { useMutation, useSelection } from "@motively/react";

const store = createListStore<{ id: string }>([{ id: "a" }]);

function App() {
  const { items, append } = useMutation(store);
  const { selectedKeys, select } = useSelection(store);

  return <button onClick={() => append({ id: "b" })}>{items.length}</button>;
}
```
