import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import {
  User,
  createUser,
  findUserByUsername,
  checkPassword,
  startSession,
  endSession,
} from "./lib/userData.js";
import { userFromToken } from "./lib/auth.js";
import plants from "./data/plants.json" with { type: "json" };
import { getPlotForUser, savePlot } from "./lib/plotData.js";
import { getClimate } from "./lib/weather.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// POST /api/register - creates a new user from the username and password sent in req.body
// 201 created, 400 if a field is missing, 409 if the username is already taken
app.post("/api/register", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and Password are both required" });
  }

  try {
    const user = await createUser(username, password);
    res.status(201).json({ user });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "That username is taken, try another." });
    }
    console.error(err);
    res.status(500).json({ message: "Could not register" });
  }
});

// POST /api/login - finds the user, checks the password, then starts a session
// sends back the new token and the user, or 401 if the username or password is wrong
app.post("/api/login", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const user = await findUserByUsername(username);

  if (!user || !(await checkPassword(user, password))) {
    return res.status(401).json({ message: "Wrong username or password." });
  }

  const token = await startSession(user);
  res.json({ token, user });
});

// GET /api/me - works out who is asking from the Bearer token in the header
// sends back that user, or 401 if the token is missing or not valid
app.get("/api/me", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "not logged in" });
  }
  res.json({ user });
});

// POST /api/logout - finds the user from their token, then clears it so it can't be used again
// 401 if no one is logged in
app.post("/api/logout", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }
  await endSession(user);
  res.json({ message: "logged out" });
});

// GET /api/plants - sends back the list of plants from plants.json (no login needed - plants are read only)
app.get("/api/plants", (req, res) => {
  res.json({ plants });
});

// GET /api/weather - sends back the typical weather for each day of the year (the average of the last 5 years) for the default location
// 502 if the weather service can't be reached
app.get("/api/weather", async (req, res) => {
  try {
    res.json(await getClimate());
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: "Could not get the weather data" });
  }
});

// GET /api/plot - sends back the logged in user's plot size and cells (creates an empty plot the first time)
// the user comes from the token, not the request body, so nobody can ask for someone else's plot
app.get("/api/plot", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }
  const plot = await getPlotForUser(user);
  res.json({
    rows: plot.rows,
    cols: plot.cols,
    cells: plot.cells,
    sowDays: plot.sowDays,
    startDate: plot.startDate,
  });
});

//checks a value is a real calendar date written as "YYYY-MM-DD" - returns true or false
function isDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// PUT /api/plot - replaces the user's cells, sowDays (the day each plant was planted) and startDate (the date of day 0) with those sent in req.body
// 400 if they don't match the saved plot size, any cell isn't null or a real plant id, any sow day isn't null or a whole number from 0 to 3650, or the start date isn't a real date
app.put("/api/plot", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const plot = await getPlotForUser(user);
  const cells = req.body.cells;
  const sowDays = req.body.sowDays;
  const startDate = req.body.startDate;
  const plantIds = plants.map((plant) => plant.id);
  const size = plot.rows * plot.cols;
  const valid =
    Array.isArray(cells) &&
    cells.length === size &&
    cells.every((cell) => cell === null || plantIds.includes(cell)) &&
    Array.isArray(sowDays) &&
    sowDays.length === size &&
    sowDays.every(
      (day) =>
        day === null || (Number.isInteger(day) && day >= 0 && day <= 3650),
    ) &&
    isDateString(startDate);

  if (!valid) {
    return res.status(400).json({
      message:
        "Cells and sow days must match the plot size, with real plants, whole-number days and a real start date.",
    });
  }

  await savePlot(plot, cells, sowDays, startDate);
  res.json({
    rows: plot.rows,
    cols: plot.cols,
    cells: plot.cells,
    sowDays: plot.sowDays,
    startDate: plot.startDate,
  });
});

const port = process.env.PORT || 3000;

try {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.init();
  console.log("Connected to MongoDB");
  app.listen(port, () => console.log(`API running on port ${port}`));
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
}
