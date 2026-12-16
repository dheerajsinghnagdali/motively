# @motively/angular

Angular interop helpers for Motively stores.

```ts
import { signal } from "@angular/core";
import { createCollection } from "@motively/core";
import { watchStore } from "@motively/angular";

const collection = createCollection([{ id: "a" }]);
const items = signal(collection.getSnapshot());
const stop = watchStore(collection, (value) => items.set([...value]));
// call stop() on destroy
```
