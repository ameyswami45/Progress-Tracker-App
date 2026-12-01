import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { loginLimiter } from "../middleware/rateLimit";

const router = Router();

// POST /api/auth/login  { "password": "..." }  ->  { "token": "..." }
router.post("/login", loginLimiter, async (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== "string" || password.length === 0) {
    res.status(400).json({ error: "password is required" });
    return;
  }

  const isMatch = await bcrypt.compare(password, config.appPasswordHash);
  if (!isMatch) {
    res.status(401).json({ error: "Wrong password" });
    return;
  }

  const token = jwt.sign({ sub: "owner" }, config.jwtSecret, {
    expiresIn: "30d",
  });
  res.json({ token });
});

export default router;
