import mongoose from "mongoose";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const locationSchema = new mongoose.Schema(
  {
    name: String,
    region: String,
    country: String,
    latitude: Number,
    longitude: Number,
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    sessionToken: { type: String, default: null },
    preferences: {
      location: { type: locationSchema, default: null },
      rows: { type: Number, default: 4, min: 1, max: 8 },
      cols: { type: Number, default: 4, min: 1, max: 8 },
    },
  },
  {
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.sessionToken;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const User = mongoose.model("User", userSchema);

export async function createUser(username, password) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ username, passwordHash });
}

export async function findUserByUsername(username) {
  return User.findOne({ username });
}

export async function checkPassword(user, password) {
  return bcrypt.compare(password, user.passwordHash);
}

export async function startSession(user) {
  const token = crypto.randomUUID();
  user.sessionToken = token;
  await user.save();
  return token;
}

export async function findUserByToken(token) {
  return User.findOne({ sessionToken: token });
}

export async function savePreferences(user, preferences) {
  user.preferences = preferences;
  await user.save();
  return user;
}

export async function endSession(user) {
  user.sessionToken = null;
  await user.save();
}
