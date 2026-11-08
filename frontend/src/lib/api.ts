// Relative on purpose: requests go to this site, which forwards /api/* to the backend (see next.config.ts).
export const API = "";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// Fetch helper for the admin API: sends the session cookie and throws ApiError on failure.
export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "Couldn't reach the server. Is the backend running?");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error ?? "Something went wrong");
  return body as T;
}

// Multipart upload (browser sets the boundary header itself).
export async function upload<T = unknown>(path: string, form: FormData): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { method: "POST", body: form, credentials: "include" });
  } catch {
    throw new ApiError(0, "Couldn't reach the server. Is the backend running?");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error ?? "Upload failed");
  return body as T;
}
