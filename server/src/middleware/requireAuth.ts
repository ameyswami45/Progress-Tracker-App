import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";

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

  try {
    jwt.verify(token, config.jwtSecret);
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  next();
};
