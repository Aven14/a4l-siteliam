export interface Specs {
  power: number;
  topSpeed: number;
  seats: number;
  trunk: number;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  color: string;
  /** Tag libre, défini par l'utilisateur dans la gestion du parc. */
  rarity: string;
  price: number;
  mileage: number;
  forSale: boolean;
  featured: boolean;
  hero: boolean;
  tagline: string;
  specs: Specs;
  createdAt: number;
}

export interface SiteState {
  cars: Car[];
  categories: string[];
  tags: string[];
  pages: CustomPage[];
  settings: SiteSettings;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  footerNote: string;
  phone: string;
  email: string;
  adminEmail: string;
  legal: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  intro: string;
  carIds: string[];
  category?: string;
  inNav: boolean;
  createdAt: number;
}
