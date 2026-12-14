import { EXPRESS_URL } from "$app/env/private";

export async function callExpress(method, path, body, token) {//the one function svelte kit uses to send a request to the express api - returns the status code and the data express sent back
  const headers = { "Content-type": "application/json" };

  if (token) {//if a token was passed in (the user is logged in) -> add it to the Authorization header as a Bearer token so express can work out who is asking
    headers.Authorization = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body) {//if there is data to send (e.g. username and password) -> this stringifys it into json so it can be sent in the request
    options.body = JSON.stringify(body);
  }

  const response = await fetch(EXPRESS_URL + path, options);//sends the request to express (e.g. http://localhost:3000/api + /login) and waits for the response
  const data = await response.json();//turns the json express sent back into an object (to use in the front end)
  return { status: response.status, data };
}