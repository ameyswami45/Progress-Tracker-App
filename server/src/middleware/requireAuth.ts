import { RequestHandler } from "express";
import jwt from "jsonwebtoken";

// Lets the request through only if it carries a valid token:
//   Authorization: Bearer <token>
export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ")
    ? header.slice("Bearer ".length)
    : undefined;
  if (!token) {
    res.status(401).json({ error: "Not logged in: missing token" });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not set in .env");
  }

  try {
    jwt.verify(token, jwtSecret);
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  next();
};
