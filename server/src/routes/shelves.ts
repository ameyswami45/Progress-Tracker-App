import { Router } from "express";
import { Shelf } from "../models/Shelf";
import { Item } from "../models/Item";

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

// PATCH /api/shelves/:id -> change only the fields that were sent
router.patch("/:id", async (req, res) => {
  const { name, icon, color, thumbnail, order } = req.body ?? {};
  const updates = Object.fromEntries(
    Object.entries({ name, icon, color, thumbnail, order }).filter(
      ([, value]) => value !== undefined,
    ),
  );

  const shelf = await Shelf.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!shelf) {
    res.status(404).json({ error: "Shelf not found" });
    return;
  }
  res.json(shelf);
});

// DELETE /api/shelves/:id -> deletes the shelf and every item on it
router.delete("/:id", async (req, res) => {
  const shelf = await Shelf.findById(req.params.id);
  if (!shelf) {
    res.status(404).json({ error: "Shelf not found" });
    return;
  }

  // Items first: if the server stopped halfway, an empty shelf is better than orphan items.
  const { deletedCount } = await Item.deleteMany({ shelfId: shelf._id });
  await shelf.deleteOne();

  res.json({
    message: `Shelf "${shelf.name}" deleted along with ${deletedCount} item(s)`,
    shelfId: shelf._id,
    deletedItems: deletedCount,
  });
});

export default router;
