import express from "express";

const app = express();
const PORT = 4000;

app.get("/api/health", (req, res) => {
  res.json({ status: "ok, Hello World!" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
