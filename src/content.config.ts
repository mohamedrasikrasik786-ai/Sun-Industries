import { defineCollection, z } from "astro:content";
import { file, glob } from "astro/loaders";

const business = defineCollection({
  loader: file("src/content/business/business.json"),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    foundedYear: z.number(),
    founder: z.string(),
    phone: z.string(),
    /** More numbers the client gave, not tied to an office. Call links only (WhatsApp stays on the main number). */
    otherPhones: z.array(z.string()).default([]),
    googleRating: z.number(),
    googleReviewCount: z.number(),
    email: z.string().nullable(),
  }),
});

const specsUpvc = defineCollection({
  loader: file("src/content/specs/upvc.json"),
  schema: z.object({
    id: z.string(),
    ratePerSqFt: z.number(),
    reinforcementThicknessMm: z.number(),
    gasketMaterial: z.string(),
    profileBrand: z.string().nullable(),
    frameWarrantyYears: z.number(),
    hardwareWarrantyYears: z.number(),
    turnaroundDays: z.number(),
    glassOptions: z.array(z.string()),
  }),
});

const serviceArea = defineCollection({
  loader: file("src/content/service-area.json"),
  schema: z.object({
    id: z.string(),
    confirmedTowns: z.array(z.string()),
    note: z.string(),
  }),
});

const whyChooseUs = defineCollection({
  loader: file("src/content/why-choose-us.json"),
  schema: z.object({
    id: z.string(),
    customerReasonGiven: z.string(),
    topPhoneQuestion: z.string(),
  }),
});

// One entry per office. Nulls are details the client has not sent yet
// (left out of the page, never invented).
const offices = defineCollection({
  loader: file("src/content/offices.json"),
  schema: z.object({
    id: z.string(),
    city: z.string(),
    district: z.string(),
    order: z.number(),
    role: z.string().nullable(),
    /** Street or area part, e.g. "Kottakarai". */
    address: z.string().nullable(),
    /** Village or town as the Google listing writes it, when it differs from `city`. */
    locality: z.string().nullable(),
    postalCode: z.string().nullable(),
    mapUrl: z.string().url().nullable(),
    phone: z.string().nullable(),
    /** Shown on the page, e.g. "Monday to Saturday, 8:30 AM to 6 PM". */
    hours: z.string().nullable(),
    /** The same hours for Google, in schema.org form, e.g. "Mo-Sa 08:30-18:00". */
    openingHours: z.string().nullable(),
    /** A second address near this office. Listed as an extra address, never as the place to see windows. */
    second: z
      .object({
        locality: z.string(),
        address: z.string(),
        postalCode: z.string(),
        mapUrl: z.string().url(),
        hours: z.string().nullable(),
        openingHours: z.string().nullable(),
      })
      .nullable(),
  }),
});

// uPVC product groups shown on /products (windows, doors, mosquito mesh).
// `id` doubles as the page anchor (/products#windows) and the enquiry
// form's product value. `types` are the confirmed product types in that group.
const products = defineCollection({
  loader: file("src/content/products.json"),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    name: z.string(),
    shortName: z.string(),
    summary: z.string().nullable(),
    types: z.array(z.string()),
    /** How each type opens, in one line. General facts about the type, not claims about ours. */
    typeNotes: z.record(z.string(), z.string()),
    enquiryLabel: z.string(),
  }),
});

const faqs = defineCollection({
  loader: file("src/content/faqs.json"),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    question: z.string(),
    answer: z.string(),
  }),
});

// Real customer reviews only. Empty until the client sends some.
const reviews = defineCollection({
  loader: file("src/content/reviews.json"),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    town: z.string(),
    quote: z.string(),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "src/content/gallery" }),
  schema: z.object({
    image: z.string(),
    caption: z.string(),
    village: z.string(),
    productType: z.string(),
  }),
});

export const collections = {
  business,
  specsUpvc,
  serviceArea,
  whyChooseUs,
  offices,
  products,
  faqs,
  reviews,
  gallery,
};
