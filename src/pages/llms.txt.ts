import type { APIRoute } from "astro";
import { getBusiness, getFaqs, getOffices, getProducts, getUpvcSpec, joinList } from "../lib/content";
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
  const url = (path: string) => absoluteUrl(path, site);

  const text = `# ${business.name}

> ${business.name} makes and fits uPVC windows, uPVC doors and mosquito mesh in Tamil Nadu, India, with offices in ${joinList(offices.map((o) => o.city))}. Founded in ${business.foundedYear} by ${business.founder}.

## Key facts

- Rate: ₹${upvc.ratePerSqFt} per sq ft (uPVC)
- Steel reinforcement: ${upvc.reinforcementThicknessMm}mm inside every uPVC frame
- Gasket: ${upvc.gasketMaterial}
- Warranty: ${upvc.frameWarrantyYears} years on the frame, ${upvc.hardwareWarrantyYears} year on the hardware
- Order to fitting: about ${upvc.turnaroundDays} days
- Glass options: ${joinList(upvc.glassOptions)}
- Phone and WhatsApp: ${business.phone}
${business.otherPhones.length ? `- Other phone numbers: ${business.otherPhones.join(", ")}\n` : ""}${business.email ? `- Email: ${business.email}\n` : ""}- Offices: ${offices.map((o) => [`${o.city} (${o.district})`, o.addressLine, o.hours, o.second && `second address: ${o.second.address}, ${o.second.locality} ${o.second.postalCode}`].filter(Boolean).join(", ")).join("; ")}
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
