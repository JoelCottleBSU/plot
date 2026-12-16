import mongoose from "mongoose";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    sessionToken: { type: String, default: null },
  },
  {
    toJSON: {
      virtuals: true,
      //this removes the secret values when a user is sent back as JSON, so they are still in the database but never leave the server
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

//this function runs when a user is created - it hashes the password using bcrypt (one way, it can't be turned back) and returns the new user
export async function createUser(username, password) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ username, passwordHash });
}

//for a user logging in it will look in the db for a user with that username and return them, or null if there isn't one
export async function findUserByUsername(username) {
  return User.findOne({ username });
}

//this checks the password by comparing the users entered password and the hashed password stored in the db for that user
export async function checkPassword(user, password) {
  return bcrypt.compare(password, user.passwordHash);
}

//this gives the user a session token which is made from crypto random token generator, then that is assigned to the sessionToken we defined in the model for each user and once this is saved - it returns the token
export async function startSession(user) {
  const token = crypto.randomUUID();
  user.sessionToken = token;
  await user.save();
  return token;
}

//this function returns the user whose sessionToken matches the one generated for their login, or null if no one has it
export async function findUserByToken(token) {
  return User.findOne({ sessionToken: token });
}

//this sets the users sessionToken to null and saves the users details, so that token won't work again
export async function endSession(user) {
  user.sessionToken = null;
  await user.save();
}
