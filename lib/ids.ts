import mongoose from "mongoose";

export function isValidId(value: string) {
  return mongoose.isValidObjectId(value);
}
