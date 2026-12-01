import { Schema, model } from "mongoose";

const shelfSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: "📁" },
    color: { type: String, default: "#6366f1" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Shelf = model("Shelf", shelfSchema);
