import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { Item, ITEM_STATUSES } from "../models/Item";
import { escapeRegex } from "../utils/escapeRegex";
import { Shelf } from "../models/Shelf";
import { definedOnly } from "../utils/definedOnly";

const router = Router();

// GET /api/items                       -> all items
// GET /api/items?shelfId=..             -> items on one shelf
// GET /api/items?status=in_progress     -> items with that status
// GET /api/items?q=react                -> titles containing "react" (any case)
// Filters can be combined: ?shelfId=..&status=..&q=..
router.get("/", async (req, res) => {
  const { shelfId, status, q } = req.query;
  const filter: Record<string, unknown> = {};

  if (typeof shelfId === "string") {
    filter.shelfId = shelfId;
  }

  if (typeof status === "string") {
    if (!(ITEM_STATUSES as readonly string[]).includes(status)) {
      res
        .status(400)
        .json({ error: `status must be one of: ${ITEM_STATUSES.join(", ")}` });
      return;
    }
    filter.status = status;
  }

  if (typeof q === "string" && q.trim() !== "") {
    filter.title = { $regex: escapeRegex(q.trim()), $options: "i" };
  }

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

// GET /api/items/:id -> one item
router.get("/:id", async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json(item);
});

// PATCH /api/items/:id -> change only the fields that were sent
router.patch("/:id", async (req, res) => {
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
    pinned,
  } = req.body ?? {};

  // Moving the item to another shelf: that shelf must exist.
  if (shelfId !== undefined && !(await Shelf.exists({ _id: shelfId }))) {
    res.status(404).json({ error: "Shelf not found" });
    return;
  }

  const updates = definedOnly({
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
    pinned,
  });
  // Changing progress from the edit form also counts as activity.
  const changes =
    current !== undefined
      ? { ...updates, lastActivityAt: new Date() }
      : updates;

  const item = await Item.findByIdAndUpdate(req.params.id, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json(item);
});

// POST /api/items/:id/progress
//   { "delta": 1 }    -> move forward (or back, with a negative number)
//   { "current": 7 }  -> jump to an exact value
//   {}                -> same as delta 1 (the +1 button)
router.post("/:id/progress", async (req, res) => {
  const { delta, current } = req.body ?? {};

  if (delta !== undefined && typeof delta !== "number") {
    res.status(400).json({ error: "delta must be a number" });
    return;
  }
  if (current !== undefined && typeof current !== "number") {
    res.status(400).json({ error: "current must be a number" });
    return;
  }

  const item = await Item.findById(req.params.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  // Work out the new value, then keep it between 0 and total.
  let next = current ?? item.current + (delta ?? 1);
  next = Math.max(0, next);
  if (item.total != null) {
    next = Math.min(next, item.total);
  }

  item.current = next;
  item.lastActivityAt = new Date();

  // Keep the status in sync with the progress.
  if (item.total != null && next >= item.total) {
    item.status = "completed";
  } else if (item.status === "planned" || item.status === "completed") {
    item.status = "in_progress";
  }

  await item.save();
  res.json(item);
});

// DELETE /api/items/:id
router.delete("/:id", async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json({ message: `Item "${item.title}" deleted`, itemId: item._id });
});

export default router;
