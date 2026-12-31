import { createHash } from "node:crypto";

/** Cloudinary's request signature: the parameters in name order, then the secret. */
export function sign(params: Record<string, string | number>, secret: string) {
  const text = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  return createHash("sha1").update(text + secret).digest("hex");
}
