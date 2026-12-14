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

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// GET /api/health - quick check that the API is running
app.get("/api/health", (req, res) => res.json({ ok: true }));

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

const port = process.env.PORT || 3000;

// connect to MongoDB first, make sure the unique username index exists, then start listening
try {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.init();
  console.log("Connected to MongoDB");
  app.listen(port, () => console.log(`API running on port ${port}`));
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
}
