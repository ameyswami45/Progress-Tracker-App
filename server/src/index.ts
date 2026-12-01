import express from "express";
import { connectDB } from "./db";

import shelvesRouter from "./routes/shelves";
import itemsRouter from "./routes/items";

import { notFound, errorHandler } from "./middleware/errorHandler";

const app = express();
app.use(express.json());

const PORT = 4000;

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/shelves", shelvesRouter);
app.use("/api/items", itemsRouter);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
