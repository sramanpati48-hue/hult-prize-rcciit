// Posters live in Cloudinary. The browser uploads them directly, with a signature only an admin can get.
import { randomUUID } from "node:crypto";
import { sign } from "./sign";

const PREFIX = "hult-events/";
export const isPosterId = (id: string) => id.startsWith(PREFIX) && /^[\w-]+$/.test(id.slice(PREFIX.length));

function config() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new Error("Cloudinary is not set up (see .env)");
  return { cloud, key, secret, api: `https://api.cloudinary.com/v1_1/${cloud}` };
}

export function uploadTicket() {
  const { key, secret, api } = config();
  const signed = { public_id: PREFIX + randomUUID(), timestamp: Math.floor(Date.now() / 1000), allowed_formats: "jpg,png,webp" };
  return { url: `${api}/image/upload`, fields: { ...signed, api_key: key, signature: sign(signed, secret) } };
}

/** Asks Cloudinary what was really uploaded, so the browser's word is never taken for it. */
export async function findImage(id: string) {
  const { cloud, key, secret, api } = config();
  const response = await fetch(`${api}/resources/image/upload/${id}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const { width, height, bytes, version } = (await response.json()) as { width: number; height: number; bytes: number; version: number };
  return { width, height, bytes, url: `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_1350,h_1350/v${version}/${id}` };
}

// a picture left behind only costs storage, so a failure here is logged and not passed on
export async function destroyImage(id: string) {
  try {
    const { key, secret, api } = config();
    const signed = { public_id: id, timestamp: Math.floor(Date.now() / 1000), invalidate: "true" };
    const body = new URLSearchParams({ ...signed, timestamp: String(signed.timestamp), api_key: key, signature: sign(signed, secret) });
    const response = await fetch(`${api}/image/destroy`, { method: "POST", body });
    if (!response.ok) console.error("Poster not removed from Cloudinary:", id, response.status);
  } catch (error) {
    console.error("Poster not removed from Cloudinary:", id, error);
  }
}
