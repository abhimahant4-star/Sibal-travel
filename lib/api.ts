import "server-only";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { getAdmin } from "./auth";
import type { AdminRole } from "./constants";
import { clientKey, rateLimit } from "./rate-limit";
import type { AdminUser } from "./types";
import { fieldErrors, type FieldErrors } from "./validations";

export class ApiError extends Error {
  constructor(public status: number, message: string, public extra: { errors?: FieldErrors; code?: string; [k: string]: unknown } = {}) {
    super(message);
  }
}

/** Browsers send Origin on every cross-site write, so a mismatch is a forged request. */
function assertSameOrigin(req: Request) {
  if (req.method === "GET") return;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let ok = false;
  try {
    ok = !!origin && new URL(origin).host === host;
  } catch {}
  if (!ok) throw new ApiError(403, "Request blocked");
}

function toResponse(error: unknown) {
  if (error instanceof ApiError) return NextResponse.json({ message: error.message, ...error.extra }, { status: error.status });
  console.error(error);
  return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
}

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Invalid request");
  }
  return validate(body, schema);
}

export function validate<T>(body: unknown, schema: ZodType<T>): T {
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError(422, "Please check the highlighted fields", { errors: fieldErrors(result.error) });
  return result.data;
}

export function publicRoute(limit: { name: string; max: number; seconds: number }, handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      assertSameOrigin(req);
      if (!(await rateLimit(limit.name, clientKey(req), limit.max, limit.seconds)))
        throw new ApiError(429, "Too many requests. Please wait a few minutes and try again.");
      return await handler(req);
    } catch (error) {
      return toResponse(error);
    }
  };
}

type Ctx<P> = { params: Promise<P> };
/** Every admin API goes through here: signed in, same origin, right role. */
export function adminRoute<P = Record<string, never>>(
  handler: (req: Request, ctx: { params: P; admin: AdminUser }) => Promise<Response>,
  role?: AdminRole,
) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      const admin = await getAdmin();
      if (!admin) throw new ApiError(401, "Please sign in again");
      assertSameOrigin(req);
      if (role === "owner") assertOwner(admin);
      return await handler(req, { params: await ctx.params, admin });
    } catch (error) {
      return toResponse(error);
    }
  };
}

export function assertOwner(admin: AdminUser) {
  if (admin.role !== "owner") throw new ApiError(403, "Only the owner can do this");
}

export const SITE_TAG = "site";
/** Public pages read through a cache; this makes an admin change visible on the next request. */
export const refreshSite = () => revalidateTag(SITE_TAG, { expire: 0 });
