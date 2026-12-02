import { Schema, model } from "mongoose";

export const ITEM_KINDS = [
  "video",
  "playlist",
  "course",
  "series",
  "movie",
  "book",
  "task",
  "other",
] as const;
export const ITEM_STATUSES = [
  "planned",
  "in_progress",
  "paused",
  "completed",
  "dropped",
] as const;

const itemSchema = new Schema(
  {
    shelfId: {
      type: Schema.Types.ObjectId,
      ref: "Shelf",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    kind: { type: String, enum: ITEM_KINDS, default: "other" },
    url: { type: String, trim: true },
    current: { type: Number, default: 0, min: 0 },
    total: { type: Number, min: 1 },
    unit: { type: String, trim: true, default: "items" },
    position: { type: String, trim: true },
    status: { type: String, enum: ITEM_STATUSES, default: "in_progress" },
    notes: { type: String, trim: true },
    thumbnail: { type: String, trim: true },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const Item = model("Item", itemSchema);
