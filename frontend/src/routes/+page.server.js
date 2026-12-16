import { fail, redirect } from "@sveltejs/kit";
import { callExpress } from "#lib/server/api.js";

const COOKIE_LIFETIME = 60 * 60 * 24 * 7;

//saves the token express gave us in a "session" cookie in the browser (httpOnly so browser javascript can't read it), so it is sent back with every request
function setSession(cookies, token) {
  cookies.set("session", token, {
    path: "/",
    httpOnly: true,
    maxAge: COOKIE_LIFETIME,
  });
}

export const actions = {
  //runs when the log in form is submitted - sends the username and password to express, and if they are right saves the session cookie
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

  //runs when the hidden save form is submitted after a drop or a start date change - sends the cells, the day each was planted and the start date to express to be saved in the db
  save: async ({ request, cookies }) => {
    const token = cookies.get("session");
    const formData = await request.formData();
    const cells = JSON.parse(formData.get("cells"));
    const sowDays = JSON.parse(formData.get("sowDays"));
    const startDate = formData.get("startDate");

    const result = await callExpress(
      "PUT",
      "/plot",
      { cells, sowDays, startDate },
      token,
    );

    if (result.status !== 200) {
      return fail(result.status, {
        form: "save",
        message: result.data.message,
      });
    }
    return { form: "save", saved: true };
  },

  //runs when the register form is submitted - creates the user in express, then logs them straight in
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

  //runs when the log out button is pressed - clears the token in express so it can't be used again, then deletes the cookie
  logout: async ({ cookies }) => {
    const token = cookies.get("session");

    if (token) {
      await callExpress("POST", "/logout", null, token);
    }

    cookies.delete("session", { path: "/" });
    redirect(303, "/");
  },
};

//runs on the server when the page is opened - gets the plants and the logged in user's plot from express and passes them to the page as data
export async function load({ locals, cookies }) {
  if (!locals.user) {
    return {
      plants: [],
      rows: 0,
      cols: 0,
      cells: [],
      sowDays: [],
      startDate: null,
      weather: null,
    };
  }

  const token = cookies.get("session");

  const plantsResult = await callExpress("GET", "/plants");
  const plotResult = await callExpress("GET", "/plot", null, token);
  const weatherResult = await callExpress("GET", "/weather");

  return {
    plants: plantsResult.data.plants,
    rows: plotResult.data.rows,
    cols: plotResult.data.cols,
    cells: plotResult.data.cells,
    sowDays: plotResult.data.sowDays,
    startDate: plotResult.data.startDate,
    weather: weatherResult.status === 200 ? weatherResult.data : null,
  };
}
