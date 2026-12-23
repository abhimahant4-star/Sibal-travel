import type { FieldErrors } from "./validations";

export class RequestError extends Error {
  constructor(message: string, public status: number, public errors: FieldErrors = {}, public body: Record<string, unknown> = {}) {
    super(message);
  }
}

/** fetch for our own JSON API: resolves with the body, throws RequestError with a readable message. */
export async function api<T = { message: string }>(url: string, method = "GET", data?: unknown, signal?: AbortSignal): Promise<T> {
  const isForm = data instanceof FormData;
  let res: Response;
  try {
    res = await fetch(url, {
      method, signal,
      headers: data && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? data : data === undefined ? undefined : JSON.stringify(data),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new RequestError("Could not reach the server. Check your connection and try again.", 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new RequestError(body.message ?? "Something went wrong. Please try again.", res.status, body.errors, body);
  return body as T;
}
