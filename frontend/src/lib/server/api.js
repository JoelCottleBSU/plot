import { EXPRESS_URL } from "$app/env/private";

//the one function svelte kit uses to send a request to the express api - adds the token as a Bearer header if there is one, and the body as json if there is one - returns the status code and the data express sent back
export async function callExpress(method, path, body, token) {
  const headers = { "Content-type": "application/json" };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(EXPRESS_URL + path, options);
  const data = await response.json();
  return { status: response.status, data };
}
