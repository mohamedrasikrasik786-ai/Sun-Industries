import { getCollection, getEntry } from "astro:content";
import { formatRupees, roughPrice } from "./estimate";

/** Single-entry collections (one JSON object each) must exist: fail the build loudly if not. */
function required<T>(entry: T | undefined, name: string): T {
  if (!entry) throw new Error(`Content entry "${name}" is missing`);
  return entry;
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/** Every office is in Tamil Nadu (geography, not a business claim). */
export const REGION = "Tamil Nadu";

/**
 * Offices in display order (the workshop first). `addressLine` is the address as
 * one line ("Kottakarai, Ramanathichenputhur, Tamil Nadu 629402"), or null
 * while the client has not sent it.
 */
export async function getOffices() {
  return (await getCollection("offices"))
    .map((e) => e.data)
    .sort(byOrder)
    .map((o) => ({
      ...o,
      addressLine: o.address
        ? [o.address, o.locality, [REGION, o.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ")
        : null,
    }));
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
  const [business, upvc, offices, products, area] = await Promise.all([getBusiness(), getUpvcSpec(), getOffices(), getProducts(), getServiceArea()]);
  // Lower-case for mid-sentence use, but keep proper nouns ("French door").
  const midSentence = (t: string) => (/^French\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
  const typesOf = (id: string) => joinList((products.find((p) => p.id === id)?.types ?? []).map(midSentence));
  return {
    rate: `₹${upvc.ratePerSqFt} per sq ft`,
    rateIncludes: joinList(upvc.rateIncludes),
    rateExtra: joinList(upvc.rateExtra),
    /** The 4 ft x 4 ft window used as the example wherever the rate is explained. */
    examplePrice: formatRupees(roughPrice(16, upvc.ratePerSqFt)),
    reinforcement: `${upvc.reinforcementThicknessMm}mm`,
    gasket: upvc.gasketMaterial,
    // Callers ask this most. Until the client names the brand, say plainly how to find out.
    profileBrand: upvc.profileBrand ? `We use ${upvc.profileBrand} profile.` : "Ask us when you call or visit, and we will tell you the brand and show you the profile.",
    frameWarranty: `${upvc.frameWarrantyYears} years`,
    hardwareWarranty: `${upvc.hardwareWarrantyYears} year${upvc.hardwareWarrantyYears === 1 ? "" : "s"}`,
    turnaround: pluralWeeks(upvc.turnaroundWeeks),
    glassOptions: joinList(upvc.glassOptions.map((g, i) => (i === 0 ? g : g.toLowerCase()))),
    windowTypes: typesOf("windows"),
    doorTypes: typesOf("doors"),
    districts: area.districtList,
    places: joinList(offices.flatMap((o) => [o.city, ...(o.second ? [o.second.locality] : [])])),
    foundedYear: String(business.foundedYear),
    founder: business.founder,
  };
}

/** Real customer reviews (none yet: the Reviews page links to Google instead). */
export async function getReviews() {
  return (await getCollection("reviews")).map((e) => e.data);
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

/** Districts where they measure and fit, as a list and as "A, B and C" for sentences. */
export async function getServiceArea() {
  const { districts } = required(await getEntry("serviceArea", "service-area"), "serviceArea/service-area").data;
  return { districts, districtList: joinList(districts) };
}

export async function getWhyChooseUs() {
  return required(await getEntry("whyChooseUs", "why-choose-us"), "whyChooseUs/why-choose-us").data;
}

/** ["a", "b", "c"] -> "a, b and c" */
export function joinList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "1 week", "2 weeks" */
export function pluralWeeks(weeks: number) {
  return `${weeks} week${weeks === 1 ? "" : "s"}`;
}

/** ["4mm", "5mm"] and ["Toughened", "Frosted"]: glass options split into thicknesses and types. */
export function splitGlass(options: string[]) {
  const isThickness = (g: string) => /^\d+mm$/.test(g);
  return { thicknesses: options.filter(isThickness), types: options.filter((g) => !isThickness(g)) };
}
