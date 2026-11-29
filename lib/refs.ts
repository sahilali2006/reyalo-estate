import { randomBytes } from "node:crypto";

export function referenceCode(prefix: "RE" | "LD" | "SV") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
