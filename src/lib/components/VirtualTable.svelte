<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  export let items: unknown[] = [];
  export let rowHeight: number = 48;
  export let overscan: number = 5;

  let container: HTMLElement | null = null;
  let scrollTop = 0;
  let containerHeight = 0;

  $: visibleCount = Math.ceil(containerHeight / rowHeight) + 2 * overscan;
  $: startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  $: endIndex = Math.min(items.length, startIndex + visibleCount);
  $: visibleItems = items.slice(startIndex, endIndex);
  $: totalHeight = items.length * rowHeight;
  $: offsetY = startIndex * rowHeight;

  function handleScroll() {
    if (container) {
      scrollTop = container.scrollTop;
    }
  }

  function handleResize() {
    if (container) {
      containerHeight = container.clientHeight;
    }
  }

  onMount(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
  });

  onDestroy(() => {
    window.removeEventListener('resize', handleResize);
  });
</script>

<div
  bind:this={container}
  class="overflow-auto"
  on:scroll={handleScroll}
>
  <div style="height: {totalHeight}px; position: relative;">
    <div style="transform: translateY({offsetY}px); position: absolute; width: 100%;">
      {#each visibleItems as item, index (startIndex + index)}
        <slot {item} {index} />
      {/each}
    </div>
  </div>
</div>
