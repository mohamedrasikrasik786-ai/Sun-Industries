import { getCollection, getEntry } from "astro:content";
import { SHOW_PLACEHOLDERS } from "./flags";

/** Single-entry collections (one JSON object each) must exist: fail the build loudly if not. */
function required<T>(entry: T | undefined, name: string): T {
  if (!entry) throw new Error(`Content entry "${name}" is missing`);
  return entry;
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/** Offices in display order (Nagercoil first). */
export async function getOffices() {
  return (await getCollection("offices")).map((e) => e.data).sort(byOrder);
}

/** Product groups in display order. */
export async function getProducts() {
  return (await getCollection("products")).map((e) => e.data).sort(byOrder);
}

/**
 * FAQ answers can use {tokens} so prices and specs live in one place
 * (specs/upvc.json, business.json, offices.json, products.json) and an
 * answer never goes stale. An unknown token fails the build.
 */
export async function getFaqs() {
  const tokens = await faqTokens();
  const fill = (text: string) =>
    text.replace(/\{(\w+)\}/g, (_, key: string) => {
      if (!(key in tokens)) throw new Error(`faqs.json uses unknown token {${key}}`);
      return tokens[key];
    });
  return (await getCollection("faqs"))
    .map((e) => ({ ...e.data, question: fill(e.data.question), answer: fill(e.data.answer) }))
    .sort(byOrder);
}

async function faqTokens(): Promise<Record<string, string>> {
  const [business, upvc, offices, products] = await Promise.all([getBusiness(), getUpvcSpec(), getOffices(), getProducts()]);
  // Lower-case for mid-sentence use, but keep proper nouns ("French door").
  const midSentence = (t: string) => (/^French\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
  const typesOf = (id: string) => joinList((products.find((p) => p.id === id)?.types ?? []).map(midSentence));
  return {
    rate: `₹${upvc.ratePerSqFt} per sq ft`,
    reinforcement: `${upvc.reinforcementThicknessMm}mm`,
    gasket: upvc.gasketMaterial,
    frameWarranty: `${upvc.frameWarrantyYears} years`,
    hardwareWarranty: `${upvc.hardwareWarrantyYears} year${upvc.hardwareWarrantyYears === 1 ? "" : "s"}`,
    turnaround: pluralWeeks(upvc.turnaroundWeeks),
    glassOptions: joinList(upvc.glassOptions.map((g, i) => (i === 0 ? g : g.toLowerCase()))),
    windowTypes: typesOf("windows"),
    doorTypes: typesOf("doors"),
    offices: joinList(offices.map((o) => o.city)),
    foundedYear: String(business.foundedYear),
    founder: business.founder,
  };
}

/** Real reviews always; demo (invented pitch) reviews only while placeholders are shown. */
export async function getReviews() {
  const entries = await getCollection("reviews");
  return entries.map((e) => e.data).filter((r) => !r.demo || SHOW_PLACEHOLDERS);
}

export async function getBusiness() {
  const { data } = required(await getEntry("business", "business"), "business/business");
  return { ...data, yearsServing: new Date().getFullYear() - data.foundedYear };
}

/** uPVC spec sheet, plus the turnaround in whole weeks for copy. */
export async function getUpvcSpec() {
  const { data } = required(await getEntry("specsUpvc", "upvc"), "specsUpvc/upvc");
  return { ...data, turnaroundWeeks: Math.round(data.turnaroundDays / 7) };
}

export async function getWhyChooseUs() {
  return required(await getEntry("whyChooseUs", "why-choose-us"), "whyChooseUs/why-choose-us").data;
}

/** ["a", "b", "c"] -> "a, b and c" */
export function joinList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "Nagercoil, Salem and Hosur" */
export const joinCities = joinList;

/** "1 week", "2 weeks" */
export function pluralWeeks(weeks: number) {
  return `${weeks} week${weeks === 1 ? "" : "s"}`;
}

/** Total number of product types across every group (windows, doors, mesh). */
export async function getProductTypeCount() {
  const products = await getProducts();
  return products.reduce((n, p) => n + p.types.length, 0);
}
