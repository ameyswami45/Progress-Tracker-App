import express from "express";
import { connectDB } from "./db";
import cors from "cors";
import { config } from "./config";

import authRouter from "./routes/auth";
import shelvesRouter from "./routes/shelves";
import itemsRouter from "./routes/items";

import { notFound, errorHandler } from "./middleware/errorHandler";
import { requireAuth } from "./middleware/requireAuth";

const app = express();

app.use(cors({ origin: config.clientOrigins }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/shelves", requireAuth, shelvesRouter);
app.use("/api/items", requireAuth, itemsRouter);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
