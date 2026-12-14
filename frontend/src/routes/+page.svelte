<script>
  import { enhance } from "$app/forms"; //makes a form submit in the background, without reloading the page
  import { tick } from "svelte"; //lets us wait for svelte to finish updating the page

  let { data, form } = $props(); //data = what load returned (plus the user from the layout), form = what an action sent back (e.g. an error message)

  let mode = $state("login"); //which form is showing when logged out - "login" or "register"

  let cells = $derived(data.cells); //the page's own copy of the cells - starts as the server's, and changes straight away when a plant is dropped
  let saveForm; //the hidden save form, so the code can submit it (set by bind:this below)

  function dragStart(event, plantId) {
    //runs when a plant starts being dragged - attaches the plant's id to the drag so the drop knows what was dropped
    event.dataTransfer.setData("text/plain", plantId);
  }

  async function drop(event, index) {
    //runs when a plant is dropped on a cell - puts the plant in that cell, then saves
    event.preventDefault(); //stops the browser doing its own thing with the drop
    const plantId = event.dataTransfer.getData("text/plain"); //the id attached in dragStart
    cells = cells.with(index, plantId); //makes a new list with just this cell changed, which is what makes svelte redraw
    await tick(); //wait for the hidden input to update with the new cells before sending
    saveForm.requestSubmit(); //submit the hidden form from code
  }

  async function clearCell(index) {
    //runs when a cell is clicked - empties it, then saves
    cells = cells.with(index, null);
    await tick();
    saveForm.requestSubmit();
  }
</script>

{#if data.user}
  <!-- logged in: show the plants and the plot -->
  <h1>Welcome back, {data.user.username}</h1>

  <div class="plot-area">
    <aside>
      <!-- the plant list - each plant can be dragged onto the grid -->
      {#each data.plants as plant}
        <div
          role="button"
          tabindex="0"
          draggable="true"
          ondragstart={(event) => dragStart(event, plant.id)}
        >
          {plant.emoji} {plant.name}
        </div>
      {/each}
    </aside>

    <!-- the grid - the number of columns comes from the saved plot -->
    <div class="grid" style:grid-template-columns="repeat({data.cols}, 5rem)">
      {#each cells as cell, index}
        <!-- one button per cell: ondragover must be cancelled or the browser refuses the drop, ondrop places the plant, onclick empties the cell -->
        <button
          type="button"
          class="cell"
          ondragover={(event) => event.preventDefault()}
          ondrop={(event) => drop(event, index)}
          onclick={() => clearCell(index)}
        >
          {data.plants.find((plant) => plant.id === cell)?.emoji ?? ""}
        </button>
      {/each}
    </div>
  </div>

  <!-- hidden form that sends the cells to the save action in +page.server.js - submitted by the code above, not by the user -->
  <form method="POST" action="?/save" use:enhance bind:this={saveForm}>
    <input type="hidden" name="cells" value={JSON.stringify(cells)} />
  </form>
{:else}
  <!-- logged out: the welcome text and the log in / register forms -->
  <h1>Plot</h1>
  <p>Plan your allotment or garden: drag plants onto your plot, see what grows well together, and preview the season ahead.</p>

  <!-- these buttons only switch which form is showing, no page change -->
  <div>
    <button type="button" onclick={() => (mode = "login")}>Log in</button>
    <button type="button" onclick={() => (mode = "register")}>Register</button>
  </div>

  {#if mode === "login"}
    <!-- action="?/login" sends this form to the login action in +page.server.js -->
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

  <!-- the error from the action, only shown under the form it belongs to -->
  {#if form?.form === mode}
    <p>{form.message}</p>
  {/if}
{/if}

<style>
  .plot-area {
    display: flex;
    gap: 2rem;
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
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
  }
</style>
