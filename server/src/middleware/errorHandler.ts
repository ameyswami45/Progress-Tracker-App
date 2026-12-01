import { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";

// Runs when no route matched the request.
export const notFound: RequestHandler = (req, res) => {
  res
    .status(404)
    .json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Runs when any route throws an error (or an awaited promise rejects).
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // A schema rule failed: required, enum, min, ...
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({ error: "Validation failed", details });
    return;
  }

  // A value couldn't be converted to the schema type, e.g. "abc" as an ObjectId.
  if (err instanceof mongoose.Error.CastError) {
    res
      .status(400)
      .json({ error: `Invalid value for ${err.path}: ${err.value}` });
    return;
  }

  // Errors Express itself flags as the client's fault, e.g. malformed JSON in the body.
  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  // Anything else is a bug or an outage: log it, and don't leak details.
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};
