import type { SiteState } from "../src/types.js";

export type { SiteState };

export interface ApiRequest {
  method: string;
  /** Chemin complet, par exemple /api/car?id=seed-vexa-halo. */
  path: string;
  body: unknown;
  cookie: string | null;
}

export interface ApiResponse {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}
