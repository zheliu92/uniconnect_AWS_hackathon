import { getUser } from "./db.js";

// Lookup user by userId
export async function lookupUser(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const user = await getUser(userId);
  if (!user) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  return user;
}

// Require admin role
export async function requireAdmin(userId) {
  const user = await lookupUser(userId);
  if (user.role !== "ADMIN") {
    const error = new Error("Forbidden: Admin access required");
    error.status = 403;
    throw error;
  }
  return user;
}

// Require student role
export async function requireStudent(userId) {
  const user = await lookupUser(userId);
  if (user.role !== "STUDENT") {
    const error = new Error("Forbidden: Student access required");
    error.status = 403;
    throw error;
  }
  return user;
}
