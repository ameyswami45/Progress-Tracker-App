import { rateLimit } from "express-rate-limit";

// Slows down password guessing: at most 10 wrong passwords per 15 minutes
// from one IP address. Successful logins don't count against the limit.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again in 15 minutes." },
});
