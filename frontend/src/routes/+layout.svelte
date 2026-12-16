<script>
  import favicon from "#lib/assets/favicon.svg";

  let { data, children } = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>Plot</title>
</svelte:head>

<nav>
  <a href="/">Home</a>

  {#if data.user}
    <span>Logged in as <strong>{data.user.username}</strong></span>

    <form method="POST" action="/?/logout">
      <button>Log out</button>
    </form>
  {/if}
</nav>

<main>
  {@render children()}
</main>
