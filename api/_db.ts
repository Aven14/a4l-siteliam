import { neon } from "@neondatabase/serverless";
import type { Car, CustomPage, SiteSettings } from "../src/types.js";
import type { SiteState } from "./_types.js";
import { defaultCategories, defaultTags, seedCars } from "../src/data/seed.js";
import { defaultSettings } from "../src/data/settings.js";

/**
 * Empreinte du mot de passe historique (H9-DP8W-JCRU-AGJC). Elle est seulement
 * utilisée pour créer la ligne d'identification au premier démarrage ; ensuite
 * la base fait foi et ADMIN_PASSWORD permet de la remplacer sans redéploiement.
 */
const BASE_SALT = "fc8432cf35b88473";
const BASE_HASH = "07b002c8a8101c995daa5dae5769380660f52b5749c0c8af60dc4276eddb106b";

type Row = Record<string, unknown>;
type Query = (strings: TemplateStringsArray, ...params: unknown[]) => Promise<Row[]>;

let cached: Query | null = null;

export function db(): Query {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL est absent : ajoutez la variable d'environnement Neon au projet.",
    );
  }
  if (!cached) cached = neon(url) as unknown as Query;
  return cached;
}

type Sql = Query;

let schemaPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = migrate().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

async function migrate() {
  const sql = db();

  // Une seule requête quand le schéma est déjà en place : sans ce garde-fou,
  // chaque démarrage à froid rejouait toutes les instructions DDL ci-dessous.
  const ready = await sql`select 1 as ok from app_meta where key = 'schema_v1'`;
  if (ready.length > 0) return;

  await sql`
    create table if not exists cars (
      id text primary key,
      brand text not null default '',
      model text not null default '',
      year integer not null default 0,
      category text not null default '',
      color text not null default '',
      rarity text not null default '',
      price integer not null default 0,
      mileage integer not null default 0,
      for_sale boolean not null default true,
      featured boolean not null default false,
      hero boolean not null default false,
      tagline text not null default '',
      power integer not null default 0,
      top_speed integer not null default 0,
      seats integer not null default 2,
      trunk integer not null default 0,
      created_at bigint not null default 0
    )
  `;

  await sql`create table if not exists categories (name text primary key, position integer not null default 0)`;
  await sql`create table if not exists tags (name text primary key, position integer not null default 0)`;

  await sql`
    create table if not exists pages (
      id text primary key,
      slug text not null unique,
      title text not null default '',
      intro text not null default '',
      car_ids jsonb not null default '[]'::jsonb,
      category text,
      in_nav boolean not null default true,
      created_at bigint not null default 0
    )
  `;

  await sql`
    create table if not exists site_settings (
      id integer primary key,
      data jsonb not null
    )
  `;

  await sql`
    create table if not exists admin_credentials (
      id integer primary key,
      salt text not null,
      hash text not null
    )
  `;

  await sql`
    create table if not exists sessions (
      token_hash text primary key,
      expires_at bigint not null
    )
  `;

  await sql`create table if not exists app_meta (key text primary key, value text not null)`;

  const seedRow = await sql`
    insert into app_meta (key, value) values ('seed_v1', '1')
    on conflict (key) do nothing
    returning key
  `;

  if (seedRow.length > 0) {
    for (const car of seedCars) await insertCar(sql, car);

    let position = 0;
    for (const name of defaultCategories) {
      await sql`insert into categories (name, position) values (${name}, ${position++}) on conflict (name) do nothing`;
    }

    position = 0;
    for (const name of defaultTags) {
      await sql`insert into tags (name, position) values (${name}, ${position++}) on conflict (name) do nothing`;
    }

    await sql`
      insert into site_settings (id, data) values (1, ${JSON.stringify(defaultSettings)}::jsonb)
      on conflict (id) do nothing
    `;
  }

  await sql`
    insert into admin_credentials (id, salt, hash) values (1, ${BASE_SALT}, ${BASE_HASH})
    on conflict (id) do nothing
  `;

  await sql`insert into app_meta (key, value) values ('schema_v1', '1') on conflict (key) do nothing`;
}

async function insertCar(sql: Sql, car: Car) {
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
    on conflict (id) do nothing
  `;
}

export async function loadState(): Promise<SiteState> {
  const sql = db();
  const [carRows, categoryRows, tagRows, pageRows, settingsRows] = await Promise.all([
    sql`select * from cars order by created_at desc`,
    sql`select name from categories order by position asc, name asc`,
    sql`select name from tags order by position asc, name asc`,
    sql`select * from pages order by created_at desc`,
    sql`select data from site_settings where id = 1`,
  ]);

  const cars: Car[] = carRows.map((row) => ({
    id: String(row.id),
    brand: String(row.brand ?? ""),
    model: String(row.model ?? ""),
    year: Number(row.year) || 0,
    category: String(row.category ?? ""),
    color: String(row.color ?? ""),
    rarity: String(row.rarity ?? ""),
    price: Number(row.price) || 0,
    mileage: Number(row.mileage) || 0,
    forSale: Boolean(row.for_sale),
    featured: Boolean(row.featured),
    hero: Boolean(row.hero),
    tagline: String(row.tagline ?? ""),
    specs: {
      power: Number(row.power) || 0,
      topSpeed: Number(row.top_speed) || 0,
      seats: Number(row.seats) || 2,
      trunk: Number(row.trunk) || 0,
    },
    createdAt: Number(row.created_at) || 0,
  }));

  const pages: CustomPage[] = pageRows.map((row) => ({
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title ?? ""),
    intro: String(row.intro ?? ""),
    carIds: Array.isArray(row.car_ids) ? row.car_ids.map(String) : [],
    category:
      typeof row.category === "string" && row.category ? row.category : undefined,
    inNav: Boolean(row.in_nav),
    createdAt: Number(row.created_at) || 0,
  }));

  const stored = (settingsRows[0]?.data ?? {}) as Partial<SiteSettings>;
  const settings: SiteSettings = { ...defaultSettings };
  (Object.keys(defaultSettings) as (keyof SiteSettings)[]).forEach((key) => {
    if (typeof stored[key] === "string") {
      settings[key] = stored[key] as string;
    }
  });

  return {
    cars,
    categories: categoryRows.map((row) => String(row.name)),
    tags: tagRows.map((row) => String(row.name)),
    pages,
    settings,
  };
}

export async function saveSettings(next: SiteSettings): Promise<void> {
  const sql = db();
  await sql`
    insert into site_settings (id, data) values (1, ${JSON.stringify(next)}::jsonb)
    on conflict (id) do update set data = excluded.data
  `;
}

export async function seedDemo(): Promise<void> {
  const sql = db();
  await sql`delete from pages`;
  await sql`delete from cars`;
  await sql`delete from categories`;
  await sql`delete from tags`;

  for (const car of seedCars) await insertCar(sql, car);

  let position = 0;
  for (const name of defaultCategories) {
    await sql`insert into categories (name, position) values (${name}, ${position++})`;
  }
  position = 0;
  for (const name of defaultTags) {
    await sql`insert into tags (name, position) values (${name}, ${position++})`;
  }
}
