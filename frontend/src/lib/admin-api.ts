export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const isForm = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (init?.body && !isForm && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`/api/v1/admin${path}`, {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
    headers,
  });
  if (res.status === 401) {
    if (typeof window !== "undefined") {
      const segment = window.location.pathname.split("/")[1];
      const locale = ["en", "mr", "kn"].includes(segment) ? segment : "en";
      window.location.replace(`/${locale}/admin/login`);
    }
    throw new AdminApiError("Session expired. Please sign in again.", 401);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      typeof (data as { detail?: unknown }).detail === "string"
        ? (data as { detail: string }).detail
        : "Request failed. Please check the form and try again.";
    throw new AdminApiError(detail, res.status);
  }
  return data as T;
}
