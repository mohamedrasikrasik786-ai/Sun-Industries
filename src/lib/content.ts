import { getCollection, getEntry } from "astro:content";
import { SHOW_PLACEHOLDERS } from "./flags";

/** Offices in display order (Nagercoil first). */
export async function getOffices() {
  const entries = await getCollection("offices");
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}

/** Product groups in display order. */
export async function getProducts() {
  const entries = await getCollection("products");
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}

export async function getFaqs() {
  const entries = await getCollection("faqs");
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}

/** Real reviews always; demo (invented pitch) reviews only while placeholders are shown. */
export async function getReviews() {
  const entries = await getCollection("reviews");
  return entries.map((e) => e.data).filter((r) => !r.demo || SHOW_PLACEHOLDERS);
}

export async function getBusiness() {
  const entry = await getEntry("business", "business");
  if (!entry) throw new Error("src/content/business/business.json is missing its 'business' entry");
  const data = entry.data;
  return { ...data, yearsServing: new Date().getFullYear() - data.foundedYear };
}

/** "Nagercoil, Salem and Hosur" */
export function joinCities(cities: string[]) {
  if (cities.length <= 1) return cities.join("");
  return `${cities.slice(0, -1).join(", ")} and ${cities[cities.length - 1]}`;
}
