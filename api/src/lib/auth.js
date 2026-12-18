import { findUserByToken } from "./userData.js";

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
