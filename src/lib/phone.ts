/**
 * Phone numbers are stored as written locally ("94430 12345" or "094430 12345").
 * Links need the international form, so every link goes through these helpers.
 */
const COUNTRY_CODE = "91";

/** "094430 12345" -> "919443012345" */
export function internationalDigits(phone: string): string {
  return COUNTRY_CODE + phone.replace(/\D/g, "").replace(/^0+/, "");
}

export function telHref(phone: string): string {
  return `tel:+${internationalDigits(phone)}`;
}

export function whatsappHref(phone: string, message: string): string {
  return `https://wa.me/${internationalDigits(phone)}?text=${encodeURIComponent(message)}`;
}
