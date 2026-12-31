import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "admin";
const HOURS = 8;

// The session is signed with the password, so changing the password signs everyone out
const sign = (value: string) => createHmac("sha256", process.env.ADMIN_PASSWORD!).update(value).digest();
const equal = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const [expires, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Number(expires) > Date.now() && !!mac && equal(Buffer.from(mac, "hex"), sign(expires));
}

export async function signIn(password: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !equal(sign(password), sign(real))) return false;
  const expires = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires).toString("hex")}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: HOURS * 3600,
    path: "/",
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
