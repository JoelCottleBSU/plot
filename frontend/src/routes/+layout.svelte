<script>
  import favicon from "#lib/assets/favicon.svg";//the little icon in the browser tab (was already here)

  let { data, children } = $props();//data comes from +layout.server.js (data.user) - children is whichever page is being shown
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>Plot</title>
</svelte:head>

<nav>
  <a href="/">Home</a>

  <!-- if someone is logged in show their username and a log out button (log in and register are on the welcome page) -->
  {#if data.user}
    <span>Logged in as <strong>{data.user.username}</strong></span>

    <!-- log out changes something (clears the token) so it is a POST form, not a link - it sends to the logout action on the / page -->
    <form method="POST" action="/?/logout">
      <button>Log out</button>
    </form>
  {/if}
</nav>

<main>
  <!-- the current page appears here -->
  {@render children()}
</main>