<script>
  import { enhance } from "$app/forms";
  import { tick } from "svelte";
  import { checkPlacement, plotHealth } from "#lib/rules.js";
  import { seasonView, dateForDay, prettyDate, seasonFor } from "#lib/season.js";
  import Sprite from "#lib/Sprite.svelte";

  let { data, form } = $props();

  let mode = $state("login");
  let draggedId = $state(null);
  let reasons = $state([]);
  let cells = $derived(data.cells);
  let sowDays = $derived(data.sowDays);
  let startDate = $derived(data.startDate);
  let day = $state(0);
  let date = $derived(startDate ? dateForDay(startDate, day) : null);
  let typical = $derived(date && data.weather ? data.weather.climate[date.slice(5)] : null);
  let season = $derived(date && data.weather ? seasonFor(date, data.weather.location.latitude) : "");
  let health = $derived(plotHealth(cells, data.cols, data.plants));
  let view = $derived(seasonView(cells, sowDays, data.plants, day));
  let saveForm;

  //works out whether putting the dragged plant in this cell would be good, bad or neutral for its neighbours - used to colour the cells while dragging
  function cellState(index) {
    if (!draggedId) return "neutral";
    return checkPlacement(cells, index, draggedId, data.cols, data.plants).state;
  }

  //runs when a plant starts being dragged - attaches the plant's id to the drag and remembers which plant it is
  function dragStart(event, plantId) {
    event.dataTransfer.setData("text/plain", plantId);
    draggedId = plantId;
  }

  //runs when a drag ends - clears the dragged plant so the highlights go away
  function dragEnd() {
    draggedId = null;
  }

  //runs when a plant is dropped on a cell - works out the reasons, puts the plant in that cell and records the slider day as the day it was planted, then submits the hidden form to save
  async function drop(event, index) {
    event.preventDefault();
    const plantId = event.dataTransfer.getData("text/plain");
    reasons = checkPlacement(cells, index, plantId, data.cols, data.plants).reasons;
    cells = cells.with(index, plantId);
    sowDays = sowDays.with(index, day);
    draggedId = null;
    await tick();
    saveForm.requestSubmit();
  }

  //runs when the start date is changed - day 0 of the simulation moves to the new date, then saves
  async function changeStartDate(newDate) {
    if (!newDate) return;
    startDate = newDate;
    await tick();
    saveForm.requestSubmit();
  }

  //runs when a cell is clicked - empties it, then saves
  async function clearCell(index) {
    cells = cells.with(index, null);
    sowDays = sowDays.with(index, null);
    await tick();
    saveForm.requestSubmit();
  }
</script>

{#if data.user}
  <h1>Welcome back, {data.user.username}</h1>

  <div class="plot-area">
    <aside>
      {#each data.plants as plant}
        <div
          role="button"
          tabindex="0"
          draggable="true"
          ondragstart={(event) => dragStart(event, plant.id)}
          ondragend={dragEnd}
        >
          <Sprite plantId={plant.id} stageIndex={plant.stages.length - 1} size={40} />
          {plant.name}
        </div>
      {/each}
    </aside>

    <div class="grid" style:grid-template-columns="repeat({data.cols}, 5rem)">
      {#each cells as cell, index}
        {@const state = cellState(index)}
        <button
          type="button"
          class="cell"
          class:good={state === "good"}
          class:bad={state === "bad"}
          ondragover={(event) => event.preventDefault()}
          ondrop={(event) => drop(event, index)}
          onclick={() => clearCell(index)}
          aria-label={view[index]?.stage ?? "empty"}
          title={view[index]?.stage ?? ""}
        >
          {#if cell}
            <Sprite plantId={cell} stageIndex={view[index]?.stageIndex ?? -1} />
          {/if}
        </button>
      {/each}
    </div>
    <label>Start date <input type="date" value={startDate} onchange={(event) => changeStartDate(event.target.value)} /></label>
    <label>Day {day} <input type="range" min="0" max="365" bind:value={day} /></label>
    {#if date}
      <p>{prettyDate(date)}{season ? ` · ${season}` : ""}</p>
    {/if}
    {#if typical}
      <p>
        Typical weather in {data.weather.location.name}: {typical.tempMin}°C to {typical.tempMax}°C,
        {Math.round(typical.rainChance * 100)}% chance of rain
        (average of {data.weather.years[0]} to {data.weather.years[1]})
      </p>
    {/if}
    <p>{health.good} good pairs, {health.bad} bad pairs</p>
    {#if reasons.length}
      <ul>
        {#each reasons as reason}
          <li>{reason}</li>
        {/each}
      </ul>
    {/if}
  </div>

  <form method="POST" action="?/save" use:enhance bind:this={saveForm}>
    <input type="hidden" name="cells" value={JSON.stringify(cells)} />
    <input type="hidden" name="sowDays" value={JSON.stringify(sowDays)} />
    <input type="hidden" name="startDate" value={startDate} />
  </form>
{:else}
  <h1>Plot</h1>
  <p>Plan your allotment or garden: drag plants onto your plot, see what grows well together, and preview the season ahead.</p>

  <div>
    <button type="button" onclick={() => (mode = "login")}>Log in</button>
    <button type="button" onclick={() => (mode = "register")}>Register</button>
  </div>

  {#if mode === "login"}
    <form method="POST" action="?/login" use:enhance>
      <label>Username <input name="username" value={form?.form === "login" ? form.username : ""} required /></label>
      <label>Password <input name="password" type="password" required /></label>
      <button>Log in</button>
    </form>
  {:else}
    <form method="POST" action="?/register" use:enhance>
      <label>Username <input name="username" value={form?.form === "register" ? form.username : ""} required /></label>
      <label>Password <input name="password" type="password" required /></label>
      <button>Create account</button>
    </form>
  {/if}

  {#if form?.form === mode}
    <p>{form.message}</p>
  {/if}
{/if}

<style>
  .plot-area {
    display: flex;
    gap: 2rem;
  }
  aside div {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: grab;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 5rem);
    gap: 0.25rem;
  }
  .cell {
    width: 5rem;
    height: 5rem;
    border: 1px solid #888;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
  }
  .cell.good { background: #d9f0d3; }
  .cell.bad { background: #f6d5d5; }
</style>
