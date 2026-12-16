//runs on the server for every page - passes the logged in user (or null) that hooks.server.js found to every page as data.user
export function load({ locals }) {
  return { user: locals.user };
}
