export function load({ locals }) {
  //runs on the server for every page - gets locals from svelte kit (filled in by hooks.server.js)
  return { user: locals.user }; //passes the logged in user (or null) to every page as data.user
}
