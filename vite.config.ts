import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { handleApi } from "./api/_handler";

/**
 * En développement, les routes /api sont servies par le même code que les
 * fonctions serverless Vercel, avec DATABASE_URL lu dans .env.local.
 */
function neonApi(): Plugin {
  return {
    name: "neon-api-dev",
    configureServer(server) {
      server.middlewares.use("/api", async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        const raw = Buffer.concat(chunks).toString("utf8");

        let parsed: unknown = null;
        if (raw.trim()) {
          try {
            parsed = JSON.parse(raw);
          } catch {
            res.statusCode = 400;
            res.setHeader("content-type", "application/json; charset=utf-8");
            res.end(JSON.stringify({ ok: false, error: "Corps JSON invalide." }));
            return;
          }
        }

        try {
          const response = await handleApi({
            method: req.method ?? "GET",
            path: `/api${req.url ?? ""}`,
            body: parsed,
            cookie: req.headers.cookie ?? null,
          });

          res.statusCode = response.status;
          for (const [name, value] of Object.entries(response.headers ?? {})) {
            res.setHeader(name, value);
          }
          res.setHeader("content-type", "application/json; charset=utf-8");
          res.setHeader("cache-control", "no-store");
          res.end(JSON.stringify(response.body));
        } catch (error) {
          console.error("[api dev]", error);
          res.statusCode = 500;
          res.setHeader("content-type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({ ok: false, error: "Erreur serveur. Réessayez." }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (!process.env.DATABASE_URL && env.DATABASE_URL) {
    process.env.DATABASE_URL = env.DATABASE_URL;
  }

  return {
    plugins: [react(), neonApi()],
    server: {
      port: 5173,
    },
  };
});
