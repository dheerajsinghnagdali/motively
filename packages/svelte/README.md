# @motively/svelte

Svelte store-contract adapter for Motively.

```svelte
<script>
  import { createCollection } from "@motively/core";
  import { toSvelteStore } from "@motively/svelte";
  const collection = createCollection([{ id: "a" }, { id: "b" }]);
  const items = toSvelteStore(collection);
</script>
{#each $items as item (item.id)}{item.id}{/each}
```
