/**
 * Structured data (JSON-LD). Every value comes from the content files and is
 * also visible on the page, as Google requires. Fields the client has not
 * sent yet (street address, hours, email, map links) are left out, not guessed.
 */
import { REGION, getBusiness, getOffices, getProducts, getServiceArea, getUpvcSpec } from "./content";
import { internationalDigits } from "./phone";
import { absoluteUrl, type Crumb } from "./seo";

const COUNTRY = "IN";

type Office = Awaited<ReturnType<typeof getOffices>>[number];

const e164 = (phone: string) => `+${internationalDigits(phone)}`;

/** Drop keys whose value is null, undefined or an empty array. */
function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v != null && !(Array.isArray(v) && v.length === 0)),
  ) as Partial<T>;
}

function officeAddress(office: Pick<Office, "address" | "locality" | "postalCode"> & { city?: string }) {
  return compact({
    "@type": "PostalAddress",
    streetAddress: office.address,
    addressLocality: office.locality ?? office.city,
    postalCode: office.postalCode,
    addressRegion: REGION,
    addressCountry: COUNTRY,
  });
}

async function areaServed() {
  const { districts } = await getServiceArea();
  return districts.map((d) => ({ "@type": "AdministrativeArea", name: `${d} district, ${REGION}` }));
}

export async function siteSchema(site: URL, imageUrl: string) {
  const business = await getBusiness();
  const offices = await getOffices();
  const products = await getProducts();
  const upvc = await getUpvcSpec();
  const [main, ...branches] = offices;
  const businessId = `${site.href}#business`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.href}#website`,
        url: site.href,
        name: business.name,
        inLanguage: "en-IN",
        publisher: { "@id": businessId },
      },
      compact({
        "@type": "HomeAndConstructionBusiness",
        "@id": businessId,
        name: business.name,
        url: site.href,
        description: `${business.name} makes and fits uPVC windows, uPVC doors and mosquito mesh, made in its own workshop in ${main.city}.`,
        telephone: e164(business.phone),
        email: business.email,
        image: imageUrl,
        logo: absoluteUrl("/logo.png", site),
        foundingDate: String(business.foundedYear),
        founder: { "@type": "Person", name: business.founder },
        address: main ? officeAddress(main) : null,
        hasMap: main?.mapUrl,
        openingHours: main?.openingHours,
        priceRange: `From ₹${upvc.ratePerSqFt} per sq ft`,
        areaServed: await areaServed(),
        department: [
          ...offices.flatMap((o) => (o.second ? [{ ...o.second, city: o.second.locality, phone: o.phone }] : [])),
          ...branches,
        ].map((o) =>
          compact({
            "@type": "HomeAndConstructionBusiness",
            name: `${business.name}, ${o.city}`,
            telephone: e164(o.phone ?? business.phone),
            address: officeAddress(o),
            hasMap: o.mapUrl,
            openingHours: o.openingHours,
          }),
        ),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "uPVC windows, doors and mosquito mesh",
          itemListElement: products.map((p) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: p.name, description: p.types.join(", ") },
          })),
        },
      }),
    ],
  };
}

/** Products page: the uPVC service with its published unit price. */
export async function upvcServiceSchema(site: URL) {
  const upvc = await getUpvcSpec();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "uPVC windows and doors, made to measure",
    serviceType: "uPVC window and door fabrication and fitting",
    provider: { "@id": `${site.href}#business` },
    areaServed: await areaServed(),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        minPrice: upvc.ratePerSqFt,
        priceCurrency: "INR",
        unitText: "sq ft",
      },
    },
  };
}

export function breadcrumbSchema(site: URL, crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path, site),
    })),
  };
}
