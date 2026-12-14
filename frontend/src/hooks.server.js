import { callExpress } from "#lib/server/api.js"; //imports the function from api.js that sends requests to express

export async function handle({ event, resolve }) {
  //svelte kit runs this before every request (every page and form) - event is the request coming in, resolve carries on and builds the page
  event.locals.user = null; //locals lasts for this one request - start by assuming no one is logged in

  const token = event.cookies.get("session"); //gets the users token from the session cookie (the browser sends this automatically)

  if (token) {
    //only ask express if there is a token
    const result = await callExpress("GET", "/me", null, token); //asks express /api/me who this token belongs to - null because a GET has no body

    if (result.status === 200) {
      //express recognised the token
      event.locals.user = result.data.user; //stores the user so every page and form can see who is logged in
    } else {
      //express said 401 - the token is fake or was cleared at logout
      event.cookies.delete("session", { path: "/" }); //deletes the cookie that no longer works - path must match the one used when it was set
    }
  }

  return resolve(event); //carry on and build the page now locals.user is set
}
