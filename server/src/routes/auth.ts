import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();

// POST /api/auth/login  { "password": "..." }  ->  { "token": "..." }
router.post("/login", async (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== "string" || password.length === 0) {
    res.status(400).json({ error: "password is required" });
    return;
  }

  const passwordHash = process.env.APP_PASSWORD_HASH;
  const jwtSecret = process.env.JWT_SECRET;
  if (!passwordHash || !jwtSecret) {
    throw new Error("APP_PASSWORD_HASH or JWT_SECRET is not set in .env");
  }

  const isMatch = await bcrypt.compare(password, passwordHash);
  if (!isMatch) {
    res.status(401).json({ error: "Wrong password" });
    return;
  }

  const token = jwt.sign({ sub: "owner" }, jwtSecret, { expiresIn: "30d" });
  res.json({ token });
});

export default router;
