import { Router } from "express";
import { Shelf } from "../models/Shelf";

const router = Router();

router.get("/", async (req, res) => {
  const shelves = await Shelf.find().sort({ order: 1, createdAt: 1 });
  res.json(shelves);
});

router.post("/", async (req, res) => {
  const { name, icon, color, thumbnail } = req.body ?? {};
  const shelf = await Shelf.create({ name, icon, color, thumbnail });
  res.status(201).json(shelf);
});

export default router;
