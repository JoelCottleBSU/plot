import mongoose from "mongoose";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema( //this is the data model for a user
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    sessionToken: { type: String, default: null },
  },
  {
    toJSON: {
      //this removes the secret values when a user is sent back as JSON, so they are still in the database but never leave the server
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

export const User = mongoose.model("User", userSchema); //defines the User model (all users in the users collection), where each user is made up of the values in the user schema

export async function createUser(username, password) {
  //this function runs when a user is created - it hashes the password using bcrypt (one way, it can't be turned back) and returns the new user
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ username, passwordHash });
}

export async function findUserByUsername(username) {
  //for a user logging in it will look in the db for a user with that username and return them, or null if there isn't one
  return User.findOne({ username });
}

export async function checkPassword(user, password) {
  //this checks the password by comparing the users entered password and the hashed password stored in the db for that user
  return bcrypt.compare(password, user.passwordHash);
}

export async function startSession(user) {
  //this gives the user a session token which is made from crypto random token generator, then that is assigned to the sessionToken we defined in the model for each user and once this is saved - it returns the token
  const token = crypto.randomUUID();
  user.sessionToken = token;
  await user.save();
  return token;
}

export async function findUserByToken(token) {
  //this function returns the user whose sessionToken matches the one generated for their login, or null if no one has it
  return User.findOne({ sessionToken: token });
}

export async function endSession(user) {
  //this sets the users sessionToken to null and saves the users details, so that token won't work again
  user.sessionToken = null;
  await user.save();
}
