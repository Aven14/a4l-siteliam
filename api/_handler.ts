import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { Car, CustomPage, SiteSettings } from "../src/types.js";
import type { ApiRequest, ApiResponse, SiteState } from "./_types.js";
import { db, ensureSchema, loadState, saveSettings, seedDemo } from "./_db.js";
import { defaultSettings } from "../src/data/settings.js";

const SESSION_MS = 8 * 60 * 60 * 1000;
const COOKIE_NAME = "h9_admin";

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function passwordHash(salt: string, password: string): string {
  return sha256(`${salt}:${password}`);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

function readCookie(cookie: string | null, name: string): string | null {
  if (!cookie) return null;
  for (const part of cookie.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

function sessionCookie(token: string): string {
  const secure = process.env.VERCEL ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(
    SESSION_MS / 1000,
  )}${secure}`;
}

function clearedCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string") throw new HttpError(400, `Champ « ${field} » invalide.`);
  return value;
}

function asCar(body: unknown): Car {
  if (!body || typeof body !== "object") throw new HttpError(400, "Voiture invalide.");
  const raw = body as Partial<Car> & { specs?: Partial<Car["specs"]> };
  const specs: Partial<Car["specs"]> = raw.specs ?? {};
  const id = asString(raw.id, "id").trim();
  if (!id) throw new HttpError(400, "Identifiant manquant.");

  return {
    id,
    brand: typeof raw.brand === "string" ? raw.brand.trim() : "",
    model: typeof raw.model === "string" ? raw.model.trim() : "",
    year: Number(raw.year) || 0,
    category: typeof raw.category === "string" ? raw.category : "",
    color: typeof raw.color === "string" ? raw.color : "",
    rarity: typeof raw.rarity === "string" ? raw.rarity : "",
    price: Math.max(0, Number(raw.price) || 0),
    mileage: Math.max(0, Number(raw.mileage) || 0),
    forSale: Boolean(raw.forSale),
    featured: Boolean(raw.featured),
    hero: Boolean(raw.hero),
    tagline: typeof raw.tagline === "string" ? raw.tagline : "",
    specs: {
      power: Math.max(0, Number(specs.power) || 0),
      topSpeed: Math.max(0, Number(specs.topSpeed) || 0),
      seats: Math.max(1, Number(specs.seats) || 1),
      trunk: Math.max(0, Number(specs.trunk) || 0),
    },
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

function asPage(body: unknown): CustomPage {
  if (!body || typeof body !== "object") throw new HttpError(400, "Page invalide.");
  const raw = body as Partial<CustomPage>;
  const id = asString(raw.id, "id").trim();
  const slug = asString(raw.slug, "slug").trim();
  const title = asString(raw.title, "title").trim();
  if (!id || !slug || !title) {
    throw new HttpError(400, "La page doit avoir un titre et une adresse.");
  }
  return {
    id,
    slug,
    title,
    intro: typeof raw.intro === "string" ? raw.intro : "",
    carIds: Array.isArray(raw.carIds) ? raw.carIds.map(String) : [],
    category:
      typeof raw.category === "string" && raw.category ? raw.category : undefined,
    inNav: Boolean(raw.inNav),
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

function asSettings(body: unknown): SiteSettings {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Informations du site invalides.");
  }
  const raw = body as Partial<SiteSettings>;
  const next: SiteSettings = { ...defaultSettings };
  (Object.keys(defaultSettings) as (keyof SiteSettings)[]).forEach((key) => {
    if (typeof raw[key] === "string") next[key] = (raw[key] as string).trim();
  });
  if (!next.name) next.name = defaultSettings.name;
  return next;
}

async function authenticate(password: string): Promise<boolean> {
  const override = process.env.ADMIN_PASSWORD;
  if (override) return safeEqual(sha256(password), sha256(override));

  const sql = db();
  const rows = await sql`select salt, hash from admin_credentials where id = 1`;
  const row = rows[0];
  if (!row) return false;
  return safeEqual(passwordHash(String(row.salt), password), String(row.hash));
}

async function openSession(): Promise<string> {
  const sql = db();
  const token = `${randomUUID()}${randomUUID()}`.replace(/-/g, "");
  const expiresAt = Date.now() + SESSION_MS;
  await sql`delete from sessions where expires_at < ${Date.now()}`;
  await sql`insert into sessions (token_hash, expires_at) values (${sha256(token)}, ${expiresAt})`;
  return token;
}

async function hasSession(req: ApiRequest): Promise<boolean> {
  const token = readCookie(req.cookie, COOKIE_NAME);
  if (!token) return false;
  const sql = db();
  const rows = await sql`
    select token_hash from sessions
    where token_hash = ${sha256(token)} and expires_at > ${Date.now()}
  `;
  return rows.length > 0;
}

async function closeSession(req: ApiRequest): Promise<void> {
  const token = readCookie(req.cookie, COOKIE_NAME);
  if (!token) return;
  const sql = db();
  await sql`delete from sessions where token_hash = ${sha256(token)}`;
}

function stateResponse(state: SiteState, status = 200): ApiResponse {
  return { status, body: state };
}

export async function handleApi(req: ApiRequest): Promise<ApiResponse> {
  const url = new URL(req.path, "http://localhost");
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const route = parts.join("/");
  const method = req.method.toUpperCase();

  try {
    await ensureSchema();

    if (method === "GET" && route === "state") {
      return { status: 200, body: await loadState() };
    }

    if (method === "GET" && route === "auth") {
      return { status: 200, body: { authed: await hasSession(req) } };
    }

    if (method === "POST" && route === "auth") {
      const body = req.body as { action?: unknown; password?: unknown } | null;
      const action = typeof body?.action === "string" ? body.action : "login";

      if (action === "logout") {
        await closeSession(req);
        return {
          status: 200,
          body: { authed: false },
          headers: { "set-cookie": clearedCookie() },
        };
      }

      if (action !== "login") throw new HttpError(400, "Action inconnue.");

      const password = typeof body?.password === "string" ? body.password.trim() : "";
      if (!password) throw new HttpError(400, "Entrez le mot de passe.");
      if (!(await authenticate(password))) {
        throw new HttpError(401, "Mot de passe incorrect.");
      }
      const token = await openSession();
      return {
        status: 200,
        body: { authed: true },
        headers: { "set-cookie": sessionCookie(token) },
      };
    }

    if (!(await hasSession(req))) {
      throw new HttpError(401, "Session expirée : reconnectez-vous.");
    }

    const sql = db();

    if (method === "POST" && route === "cars") {
      const body = (req.body ?? {}) as { action?: unknown };
      if (body.action === "reset") {
        await seedDemo();
        return stateResponse(await loadState());
      }
      const car = asCar(req.body);
      await sql`
        insert into cars (
          id, brand, model, year, category, color, rarity, price, mileage,
          for_sale, featured, hero, tagline, power, top_speed, seats, trunk, created_at
        ) values (
          ${car.id}, ${car.brand}, ${car.model}, ${car.year}, ${car.category},
          ${car.color}, ${car.rarity}, ${car.price}, ${car.mileage},
          ${car.forSale}, ${car.featured}, ${car.hero}, ${car.tagline},
          ${car.specs.power}, ${car.specs.topSpeed}, ${car.specs.seats},
          ${car.specs.trunk}, ${car.createdAt}
        )
        on conflict (id) do update set
          brand = excluded.brand, model = excluded.model, year = excluded.year,
          category = excluded.category, color = excluded.color,
          rarity = excluded.rarity, price = excluded.price, mileage = excluded.mileage,
          for_sale = excluded.for_sale, featured = excluded.featured,
          hero = excluded.hero, tagline = excluded.tagline, power = excluded.power,
          top_speed = excluded.top_speed, seats = excluded.seats, trunk = excluded.trunk
      `;
      return stateResponse(await loadState());
    }

    if (method === "DELETE" && route === "cars") {
      const id = url.searchParams.get("id") ?? "";
      if (!id) throw new HttpError(400, "Voiture manquante.");
      await sql`delete from cars where id = ${id}`;
      await sql`update pages set car_ids = car_ids - ${id}`;
      return stateResponse(await loadState());
    }

    if (method === "POST" && (route === "categories" || route === "tags")) {
      const isCategory = route === "categories";
      const body = (req.body ?? {}) as {
        action?: unknown;
        name?: unknown;
        to?: unknown;
      };
      const action = String(body.action ?? "");
      const name = typeof body.name === "string" ? body.name.trim() : "";

      const existingRows = isCategory
        ? await sql`select name from categories order by position asc`
        : await sql`select name from tags order by position asc`;
      const existing = existingRows.map((row) => String(row.name));

      if (action === "add") {
        if (!name) throw new HttpError(400, "Indiquez un nom.");
        if (existing.some((item) => item.toLowerCase() === name.toLowerCase())) {
          throw new HttpError(409, `« ${name} » existe déjà.`);
        }
        if (isCategory) {
          await sql`insert into categories (name, position) values (${name}, ${existing.length})`;
        } else {
          await sql`insert into tags (name, position) values (${name}, ${existing.length})`;
        }
        return stateResponse(await loadState());
      }

      if (!existing.includes(name)) {
        throw new HttpError(404, `« ${name} » est introuvable.`);
      }

      if (action === "rename") {
        const to = typeof body.to === "string" ? body.to.trim() : "";
        if (!to) throw new HttpError(400, "Indiquez un nom.");
        if (
          existing.some(
            (item) => item !== name && item.toLowerCase() === to.toLowerCase(),
          )
        ) {
          throw new HttpError(409, `« ${to} » existe déjà.`);
        }
        if (isCategory) {
          await sql`update categories set name = ${to} where name = ${name}`;
          await sql`update cars set category = ${to} where category = ${name}`;
          await sql`update pages set category = ${to} where category = ${name}`;
        } else {
          await sql`update tags set name = ${to} where name = ${name}`;
          await sql`update cars set rarity = ${to} where rarity = ${name}`;
        }
        return stateResponse(await loadState());
      }

      if (action === "delete") {
        if (isCategory) {
          if (existing.length <= 1) {
            throw new HttpError(400, "Il doit rester au moins une catégorie.");
          }
          const used = await sql`select count(*)::int as count from cars where category = ${name}`;
          if (Number(used[0]?.count) > 0) {
            throw new HttpError(
              409,
              `« ${name} » est utilisée par une voiture : changez sa catégorie d'abord.`,
            );
          }
          await sql`delete from categories where name = ${name}`;
        } else {
          const used = await sql`select count(*)::int as count from cars where rarity = ${name}`;
          if (Number(used[0]?.count) > 0) {
            throw new HttpError(
              409,
              `« ${name} » est encore utilisé : retirez-le des voitures d'abord.`,
            );
          }
          await sql`delete from tags where name = ${name}`;
        }
        return stateResponse(await loadState());
      }

      throw new HttpError(400, "Action inconnue.");
    }

    if (method === "POST" && route === "pages") {
      const page = asPage(req.body);
      try {
        await sql`
          insert into pages (id, slug, title, intro, car_ids, category, in_nav, created_at)
          values (${page.id}, ${page.slug}, ${page.title}, ${page.intro},
                  ${JSON.stringify(page.carIds)}::jsonb, ${page.category ?? null},
                  ${page.inNav}, ${page.createdAt})
          on conflict (id) do update set
            slug = excluded.slug, title = excluded.title, intro = excluded.intro,
            car_ids = excluded.car_ids, category = excluded.category,
            in_nav = excluded.in_nav
        `;
      } catch (error) {
        if (String(error).includes("pages_slug_key")) {
          throw new HttpError(409, "Cette adresse est déjà utilisée par une autre page.");
        }
        throw error;
      }
      return stateResponse(await loadState());
    }

    if (method === "DELETE" && route === "pages") {
      const id = url.searchParams.get("id") ?? "";
      if (!id) throw new HttpError(400, "Page manquante.");
      await sql`delete from pages where id = ${id}`;
      return stateResponse(await loadState());
    }

    if (method === "PUT" && route === "settings") {
      await saveSettings(asSettings(req.body));
      return stateResponse(await loadState());
    }

    throw new HttpError(404, `Route inconnue : ${method} /${route}`);
  } catch (error) {
    if (error instanceof HttpError) {
      return { status: error.status, body: { ok: false, error: error.message } };
    }
    if (error instanceof Error && error.message.includes("DATABASE_URL")) {
      console.error("[api]", error);
      return {
        status: 503,
        body: {
          ok: false,
          error:
            "Base de données non configurée : ajoutez DATABASE_URL dans les variables d'environnement du projet, puis redéployez.",
        },
      };
    }
    console.error("[api]", error);
    return {
      status: 500,
      body: { ok: false, error: "Erreur serveur. Réessayez dans un instant." },
    };
  }
}
