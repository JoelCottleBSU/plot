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
  savePreferences,
} from "./lib/userData.js";
import { userFromToken } from "./lib/auth.js";
import plants from "./data/plants.json" with { type: "json" };
import { getPlotForUser, savePlot } from "./lib/plotData.js";
import { getClimate } from "./lib/weather.js";
import { searchLocations, cleanLocation } from "./lib/locations.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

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

app.get("/api/me", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "not logged in" });
  }
  res.json({ user });
});

app.post("/api/logout", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }
  await endSession(user);
  res.json({ message: "logged out" });
});

app.get("/api/plants", (req, res) => {
  res.json({ plants });
});

app.get("/api/locations", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < 2) {
    return res
      .status(400)
      .json({ message: "Type at least 2 characters to search." });
  }

  try {
    res.json({ locations: await searchLocations(query) });
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: "Could not search for locations" });
  }
});

app.put("/api/preferences", async (req, res) => {
  const user = await userFromToken(req);
  if (!user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const location = cleanLocation(req.body.location);
  const { rows, cols } = req.body;
  const validSize = (n) => Number.isInteger(n) && n >= 1 && n <= 8;

  if (!location || !validSize(rows) || !validSize(cols)) {
    return res.status(400).json({
      message: "Needs a location and a plot size of 1 to 8 rows and columns.",
    });
  }

  await savePreferences(user, { location, rows, cols });
  res.json({ user });
});

app.get("/api/weather", async (req, res) => {
  try {
    res.json(await getClimate());
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: "Could not get the weather data" });
  }
});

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

function isDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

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
