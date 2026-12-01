import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { Item } from "../models/Item";
import { Shelf } from "../models/Shelf";

const router = Router();

// GET /api/items            -> all items
// GET /api/items?shelfId=.. -> items on one shelf
router.get("/", async (req, res) => {
  const { shelfId } = req.query;
  const filter = typeof shelfId === "string" ? { shelfId } : {};
  const items = await Item.find(filter).sort({
    pinned: -1,
    lastActivityAt: -1,
  });
  res.json(items);
});

router.post("/", async (req, res) => {
  const {
    shelfId,
    title,
    kind,
    url,
    current,
    total,
    unit,
    position,
    status,
    notes,
    thumbnail,
    tags,
  } = req.body ?? {};

  if (!isValidObjectId(shelfId)) {
    res.status(400).json({ error: "shelfId is missing or not a valid id" });
    return;
  }
  if (!(await Shelf.exists({ _id: shelfId }))) {
    res.status(404).json({ error: "Shelf not found" });
    return;
  }

  const item = await Item.create({
    shelfId,
    title,
    kind,
    url,
    current,
    total,
    unit,
    position,
    status,
    notes,
    thumbnail,
    tags,
  });
  res.status(201).json(item);
});

export default router;
