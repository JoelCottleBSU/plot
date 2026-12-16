import { callExpress } from "#lib/server/api.js";

//svelte kit runs this before every request (every page and form) - it reads the session cookie, asks express /api/me who the token belongs to, and puts that user in event.locals.user (or null) so every page knows who is logged in - if express doesn't recognise the token the cookie is deleted
export async function handle({ event, resolve }) {
  event.locals.user = null;

  const token = event.cookies.get("session");

  if (token) {
    const result = await callExpress("GET", "/me", null, token);

    if (result.status === 200) {
      event.locals.user = result.data.user;
    } else {
      event.cookies.delete("session", { path: "/" });
    }
  }

  return resolve(event);
}
