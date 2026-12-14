import { fail, redirect } from "@sveltejs/kit";
import { callExpress } from "#lib/server/api.js"; //the function that sends requests to the express api

const COOKIE_LIFETIME = 60 * 60 * 24 * 7; //how long the session cookie lasts in seconds (one week)

function setSession(cookies, token) {
  //saves the token express gave us in a "session" cookie in the browser, so it is sent back with every request
  cookies.set("session", token, {
    path: "/", //send the cookie for every page on the site
    httpOnly: true, //browser javascript can't read it, only the server can
    maxAge: COOKIE_LIFETIME, //how long the browser keeps it
  });
}

// the form actions - each runs on the server when a form with action="?/name" is submitted
export const actions = {
  login: async ({ request, cookies }) => {
    //runs when the log in form is submitted - sends the username and password to express, and if right saves the session cookie
    const formData = await request.formData(); //the values typed into the form
    const username = formData.get("username");
    const password = formData.get("password");

    const result = await callExpress("POST", "/login", { username, password });

    if (result.status !== 200) {
      //wrong details - stay on the page and send the error back (and the username so the box can be refilled)
      return fail(result.status, {
        form: "login",
        message: result.data.message,
        username,
      });
    }

    setSession(cookies, result.data.token); //express made a token for this user, so keep it in the cookie
    redirect(303, "/"); //reload the home page, now logged in
  },

  save: async ({ request, cookies }) => {
    //runs when the hidden save form is submitted after a drop - sends the cells to express to be saved in the db
    const token = cookies.get("session"); //the token comes from the cookie, so the browser javascript never sees it
    const formData = await request.formData();
    const cells = JSON.parse(formData.get("cells")); //the form sends the cells as text, so turn them back into a list

    const result = await callExpress("PUT", "/plot", { cells }, token);

    if (result.status !== 200) {
      //express refused (e.g. not logged in or cells not valid) - send the error back to the page
      return fail(result.status, {
        form: "save",
        message: result.data.message,
      });
    }
    return { form: "save", saved: true };
  },

  register: async ({ request, cookies }) => {
    //runs when the register form is submitted - creates the user in express, then logs them straight in
    const formData = await request.formData();
    const username = formData.get("username");
    const password = formData.get("password");

    const result = await callExpress("POST", "/register", {
      username,
      password,
    });

    if (result.status !== 201) {
      //e.g. username taken - stay on the page and show the error
      return fail(result.status, {
        form: "register",
        message: result.data.message,
        username,
      });
    }

    const login = await callExpress("POST", "/login", { username, password }); //log them in with the details they just used
    setSession(cookies, login.data.token);
    redirect(303, "/");
  },

  logout: async ({ cookies }) => {
    //runs when the log out button is pressed - clears the token in express, then deletes the cookie
    const token = cookies.get("session");

    if (token) {
      await callExpress("POST", "/logout", null, token); //so the token can't be used again, even if someone copied it
    }

    cookies.delete("session", { path: "/" }); //path must match the one used when the cookie was set
    redirect(303, "/");
  },
};

// load runs on the server when the page is opened (actions run when a form is submitted)
// it gets the plants and the user's plot from express and passes them to the page as data
export async function load({ locals, cookies }) {
  if (!locals.user) {
    //nobody logged in (locals.user was set in hooks.server.js) so there is nothing to fetch
    return { plants: [], rows: 0, cols: 0, cells: [] };
  }

  const token = cookies.get("session");

  const plantsResult = await callExpress("GET", "/plants"); //no token needed - plants are the same for everyone
  const plotResult = await callExpress("GET", "/plot", null, token); //the token tells express whose plot to send

  return {
    plants: plantsResult.data.plants,
    rows: plotResult.data.rows,
    cols: plotResult.data.cols,
    cells: plotResult.data.cells,
  };
}
