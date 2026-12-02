import type { Car, CustomPage, SiteSettings, SiteState } from "../types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: "same-origin",
      ...init,
      headers: init?.body ? { "content-type": "application/json" } : undefined,
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur.", 0);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Réponse sans corps JSON.
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Erreur ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function body(value: unknown): RequestInit {
  return { method: "POST", body: JSON.stringify(value) };
}

export function fetchState(): Promise<SiteState> {
  return request<SiteState>("/api/state");
}

export function session(): Promise<{ authed: boolean }> {
  return request<{ authed: boolean }>("/api/auth");
}

export function login(password: string): Promise<{ authed: boolean }> {
  return request<{ authed: boolean }>("/api/auth", body({ action: "login", password }));
}

export function logout(): Promise<{ authed: boolean }> {
  return request<{ authed: boolean }>("/api/auth", body({ action: "logout" }));
}

export function saveCar(car: Car): Promise<SiteState> {
  return request<SiteState>("/api/cars", body(car));
}

export function deleteCar(id: string): Promise<SiteState> {
  return request<SiteState>(`/api/cars?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function resetStock(): Promise<SiteState> {
  return request<SiteState>("/api/cars", body({ action: "reset" }));
}

export function saveCategory(
  action: "add" | "rename" | "delete",
  name: string,
  to?: string,
): Promise<SiteState> {
  return request<SiteState>("/api/categories", body({ action, name, to }));
}

export function saveTag(
  action: "add" | "rename" | "delete",
  name: string,
  to?: string,
): Promise<SiteState> {
  return request<SiteState>("/api/tags", body({ action, name, to }));
}

export function savePage(page: CustomPage): Promise<SiteState> {
  return request<SiteState>("/api/pages", body(page));
}

export function deletePage(id: string): Promise<SiteState> {
  return request<SiteState>(`/api/pages?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function saveSettings(settings: SiteSettings): Promise<SiteState> {
  return request<SiteState>("/api/settings", { method: "PUT", body: JSON.stringify(settings) });
}
