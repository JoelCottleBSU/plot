import { callExpress } from "#lib/server/api.js";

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
