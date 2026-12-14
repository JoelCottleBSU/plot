import { fail, redirect } from "@sveltejs/kit";
import { callExpress } from "#lib/server/api.js";

const COOKIE_LIFETIME = 60 * 60 * 24 * 7;

function setSession(cookies, token) {
  cookies.set("session", token, {
    path: "/",
    httpOnly: true,
    maxAge: COOKIE_LIFETIME,
  });
}

export const actions = {
  login: async ({ request, cookies }) => {
    const formData = await request.formData();
    const username = formData.get("username");
    const password = formData.get("password");

    const result = await callExpress("POST", "/login", { username, password });

    if (result.status !== 200) {
      return fail(result.status, {
        form: "login",
        message: result.data.message,
        username,
      });
    }

    setSession(cookies, result.data.token);
    redirect(303, "/");
  },

  register: async ({ request, cookies }) => {
    const formData = await request.formData();
    const username = formData.get("username");
    const password = formData.get("password");

    const result = await callExpress("POST", "/register", {
      username,
      password,
    });

    if (result.status !== 201) {
      return fail(result.status, {
        form: "register",
        message: result.data.message,
        username,
      });
    }

    const login = await callExpress("POST", "/login", { username, password });
    setSession(cookies, login.data.token);
    redirect(303, "/");
  },

  logout: async ({ cookies }) => {
    const token = cookies.get("session");

    if (token) {
      await callExpress("POST", "/logout", null, token);
    }

    cookies.delete("session", { path: "/" });
    redirect(303, "/");
  },
};
