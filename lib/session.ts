import { SignJWT, jwtVerify } from "jose";

/** Token helpers with no database access, so proxy.ts can use them too. */
export const SESSION_COOKIE = "sibal_admin";
export const SESSION_SECONDS = 8 * 60 * 60;

export function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return secret;
}
const key = () => new TextEncoder().encode(authSecret());

export const signSession = (id: string, version: number) =>
  new SignJWT({ v: version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setAudience("admin")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(key());

export async function verifySession(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"], audience: "admin" });
    return payload.sub && typeof payload.v === "number" ? { id: payload.sub, version: payload.v } : null;
  } catch {
    return null;
  }
}
