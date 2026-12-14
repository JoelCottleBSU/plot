<script>
  import { enhance } from "$app/forms";

  let { data, form } = $props();

  let mode = $state("login");
</script>

{#if data.user}
  <h1>Welcome back, {data.user.username}</h1>
  <p>Your plot is coming soon.</p>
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