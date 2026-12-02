import type { Car, Specs } from "../types";

export function carName(car: Car): string {
  return `${car.brand} ${car.model}`;
}

const euroFormat = new Intl.NumberFormat("fr-FR");

function euro(value: number): string {
  // L'espace fine insécable de fr-FR n'est pas rendue par toutes les polices.
  return euroFormat.format(value).replace(/\u202f/g, "\u00a0");
}

export function formatPrice(value: number): string {
  if (!value) return "Prix sur demande";
  return `${euro(value)} €`;
}

export function formatPriceShort(value: number): string {
  if (value >= 1000000) {
    const millions = value / 1000000;
    return `${millions.toFixed(millions % 1 === 0 ? 0 : 2).replace(".", ",")} M €`;
  }
  if (value >= 1000) {
    const thousands = value / 1000;
    return `${thousands.toFixed(thousands % 1 === 0 ? 0 : 0).replace(".", ",")} k €`;
  }
  return `${euro(value)} €`;
}

export function formatNumber(value: number, unit = ""): string {
  const formatted = new Intl.NumberFormat("fr-FR").format(value);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function searchKey(car: Car): string {
  return [
    car.brand,
    car.model,
    car.category,
    car.color,
    car.rarity,
    car.year,
    car.tagline,
  ]
    .join(" ")
    .toLowerCase();
}

export function matchesQuery(car: Car, query: string): boolean {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return true;
  return cleaned
    .split(/\s+/)
    .every((token) => searchKey(car).includes(token));
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `car-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function emptyCar(category = "Sportive"): Car {
  return {
    id: newId(),
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    category,
    color: "",
    rarity: "",
    price: 0,
    mileage: 0,
    forSale: true,
    featured: false,
    hero: false,
    tagline: "",
    specs: {
      power: 0,
      topSpeed: 0,
      seats: 2,
      trunk: 0,
    },
    createdAt: Date.now(),
  };
}

export function normalizeCar(raw: Partial<Car>): Car {
  const base = emptyCar();
  const specs = (raw.specs ?? {}) as Partial<Specs> & Record<string, unknown>;
  const car: Partial<Car> = { ...raw };
  // Les anciennes fiches enregistrées dans le navigateur contenaient des photos.
  delete (car as { photos?: unknown }).photos;

  return {
    ...base,
    ...car,
    brand: raw.brand ?? base.brand,
    model: raw.model ?? base.model,
    category: raw.category ?? base.category,
    color: raw.color ?? base.color,
    tagline: raw.tagline ?? base.tagline,
    specs: {
      power: Number(specs.power) || 0,
      topSpeed: Number(specs.topSpeed) || 0,
      seats: Number(specs.seats) || 2,
      trunk: Number(specs.trunk) || 0,
    },
  };
}
