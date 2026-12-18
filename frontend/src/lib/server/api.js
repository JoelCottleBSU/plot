import { EXPRESS_URL } from "$app/env/private";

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
