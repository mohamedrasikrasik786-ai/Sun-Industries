import type { APIRoute } from "astro";
import { getBusiness, getFaqs, getOffices, getProducts, getServiceArea, getUpvcSpec, joinList } from "../lib/content";
import { absoluteUrl } from "../lib/seo";

// Plain-text summary for AI assistants (llmstxt.org format). Built from the
// same content files as the pages, so it never disagrees with the site.
export const GET: APIRoute = async ({ site }) => {
  const [business, upvc, offices, products, faqs] = await Promise.all([
    getBusiness(),
    getUpvcSpec(),
    getOffices(),
    getProducts(),
    getFaqs(),
  ]);
  const { districtList } = await getServiceArea();
  const url = (path: string) => absoluteUrl(path, site);

  const text = `# ${business.name}

> ${business.name} makes and fits uPVC windows, uPVC doors and mosquito mesh in Tamil Nadu, India, with its workshop in ${offices[0].city}. Founded in ${business.foundedYear} by ${business.founder}.

## Key facts

- Rate: from ₹${upvc.ratePerSqFt} per sq ft (uPVC), including ${joinList(upvc.rateIncludes)}. Some types cost more, and ${joinList(upvc.rateExtra)} are extra
- Steel reinforcement: ${upvc.reinforcementThicknessMm}mm inside every uPVC frame
- Gasket: ${upvc.gasketMaterial}
- Warranty: ${upvc.frameWarrantyYears} years on the frame, ${upvc.hardwareWarrantyYears} year on the hardware
- Order to fitting: about ${upvc.turnaroundDays} days
- Glass options: ${joinList(upvc.glassOptions)}
- Phone: ${business.phone}
- WhatsApp: ${business.whatsapp}
${business.otherPhones.length ? `- Other phone numbers: ${business.otherPhones.join(", ")}\n` : ""}${business.email ? `- Email: ${business.email}\n` : ""}- Service area: ${districtList} districts, Tamil Nadu
- Where to visit: ${offices.map((o) => [`${o.city} (${o.district})`, o.addressLine, o.hours, o.second && `also: ${o.second.address}, ${o.second.locality} ${o.second.postalCode}`].filter(Boolean).join(", ")).join("; ")}
- Google rating: ${business.googleRating.toFixed(1)} from ${business.googleReviewCount} reviews

## Products

${products.map((p) => `- ${p.name}: ${p.types.join(", ")}`).join("\n")}

## Pages

- [Products and specs](${url("/products/")}): every window, door and mesh type, glass options and the full spec
- [Our work](${url("/our-work/")}): photos of fitted windows and doors
- [About us](${url("/about/")}): history and how the frames are built
- [Reviews and questions](${url("/reviews/")}): our Google rating and answers to common questions
- [Contact](${url("/contact/")}): call, WhatsApp, enquiry form and office details

## Questions customers ask

${faqs.map((f) => `- ${f.question} ${f.answer}`).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
