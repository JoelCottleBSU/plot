import { findUserByToken } from "./userData.js";

//checks the request has a header in the Bearer token format, then cuts off the first 7 characters ("Bearer ") to get the token, and passes that token to the function in user data file to find the user who has it - returns that user, or null if no one is logged in
export async function userFromToken(req) {
  const header = req.get("Authorization");

  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  const token = header.slice(7);
  if (token === "") {
    return null;
  }

  return findUserByToken(token);
}
