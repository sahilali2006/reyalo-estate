// Single public contact number for ALL property enquiries.
// Customers never see the number of the person who listed the property.
export const COMPANY_PHONE = "+918299312391";
export const COMPANY_WHATSAPP = "918299312391";
export const COMPANY_PHONE_LABEL = "+91 82993 12391";
export const COMPANY_CALL_LINK = `tel:${COMPANY_PHONE}`;

export type PropertyContactInfo = {
  title: string;
  ref?: string;
  listingType?: "sell" | "rent";
  type?: string;
  location?: string;
  city?: string;
  priceLabel?: string;
  size?: string;
  beds?: number;
  baths?: number;
  amenities?: string[];
  description?: string;
};

export function propertyMessage(p: PropertyContactInfo): string {
  const lines: string[] = ["Hi Reyalo Estate, I'm interested in this property:", "", `*${p.title}*`];
  if (p.ref) lines.push(`Ref: ${p.ref}`);
  if (p.listingType) lines.push(`Listing: ${p.listingType === "rent" ? "For Rent" : "For Sale"}`);
  if (p.type) lines.push(`Type: ${p.type}`);
  const place = [p.location, p.city].filter(Boolean).join(", ");
  if (place) lines.push(`Location: ${place}`);
  if (p.priceLabel) lines.push(`Price: ${p.priceLabel}`);
  if (p.size) lines.push(`Size: ${p.size}`);
  const rooms = [p.beds ? `${p.beds} bedrooms` : "", p.baths ? `${p.baths} bathrooms` : ""].filter(Boolean).join(", ");
  if (rooms) lines.push(`Rooms: ${rooms}`);
  if (p.amenities?.length) lines.push(`Amenities: ${p.amenities.slice(0, 12).join(", ")}`);
  const description = (p.description || "").replace(/\s+/g, " ").trim();
  if (description) lines.push(`Details: ${description.length > 300 ? `${description.slice(0, 297)}...` : description}`);
  lines.push("", "Please share more details and help me arrange a visit.");
  return lines.join("\n");
}

export function propertyWhatsappLink(p: PropertyContactInfo): string {
  return `https://wa.me/${COMPANY_WHATSAPP}?text=${encodeURIComponent(propertyMessage(p))}`;
}
