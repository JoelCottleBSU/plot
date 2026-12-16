<script>
  import { spriteRects } from "#lib/sprites.js";

  let { plantId, stageIndex, size = 64 } = $props();

  let rects = $derived(spriteRects(plantId, stageIndex));
</script>

<svg viewBox="0 0 16 16" width={size} height={size} shape-rendering="crispEdges" aria-hidden="true">
  {#each rects as rect}
    <rect x={rect.x} y={rect.y} width={rect.width} height="1" fill={rect.colour} />
  {/each}
</svg>
