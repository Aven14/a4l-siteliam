import { handleApi } from "./_handler.js";

interface VercelRequestLike {
  method?: string;
  url?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponseLike {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike,
): Promise<void> {
  const rawCookie = req.headers.cookie;
  const cookie = Array.isArray(rawCookie) ? rawCookie.join("; ") : rawCookie ?? null;

  try {
    const response = await handleApi({
      method: req.method ?? "GET",
      path: req.url ?? "/api",
      body: req.body,
      cookie,
    });

    res.statusCode = response.status;
    for (const [name, value] of Object.entries(response.headers ?? {})) {
      res.setHeader(name, value);
    }
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("cache-control", "no-store");
    res.end(JSON.stringify(response.body));
  } catch (error) {
    console.error("[api] unhandled", error);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({ ok: false, error: "Erreur serveur. Réessayez dans un instant." }),
    );
  }
}
