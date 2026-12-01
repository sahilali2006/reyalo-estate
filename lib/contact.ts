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
  lang?: "en" | "hi";
};

function toHindiTerm(value: string): string {
  return value
    .replace(/\bVaranasi\b/g, "वाराणसी")
    .replace(/\bLucknow\b/g, "लखनऊ")
    .replace(/\bGhazipur\b/g, "गाज़ीपुर")
    .replace(/\bHouse \/ Villa\b/g, "मकान / विला")
    .replace(/\bFlat \/ Apartment\b/g, "फ़्लैट / अपार्टमेंट")
    .replace(/\bPlot \/ Land\b/g, "प्लॉट / ज़मीन")
    .replace(/\bCommercial space\b/g, "कमर्शियल स्पेस")
    .replace(/\bsq\.?\s*ft\b/gi, "वर्ग फ़ीट")
    .replace(/\/\s*mo\b/g, "/ माह")
    .replace(/\bLakh\b/g, "लाख")
    .replace(/\bCr\b/g, "करोड़");
}

export function propertyMessage(p: PropertyContactInfo): string {
  const isHindi =
    p.lang === "hi" ||
    (!p.lang && typeof document !== "undefined" && document.documentElement.lang === "hi");

  if (isHindi) {
    const lines: string[] = ["नमस्ते रेयालो एस्टेट, मुझे इस प्रॉपर्टी में रुचि है:", "", `*${toHindiTerm(p.title)}*`];
    if (p.ref) lines.push(`रेफ़रेंस: ${p.ref}`);
    if (p.listingType) lines.push(`श्रेणी: ${p.listingType === "rent" ? "किराए के लिए" : "बिक्री के लिए"}`);
    if (p.type) lines.push(`प्रकार: ${toHindiTerm(p.type)}`);
    const place = [p.location, p.city].filter(Boolean).map((v) => toHindiTerm(String(v))).join(", ");
    if (place) lines.push(`स्थान: ${place}`);
    if (p.priceLabel) lines.push(`कीमत: ${toHindiTerm(p.priceLabel)}`);
    if (p.size) lines.push(`आकार: ${toHindiTerm(p.size)}`);
    const rooms = [p.beds ? `${p.beds} बेडरूम` : "", p.baths ? `${p.baths} बाथरूम` : ""].filter(Boolean).join(", ");
    if (rooms) lines.push(`कमरे: ${rooms}`);
    if (p.amenities?.length) lines.push(`सुविधाएँ: ${p.amenities.slice(0, 12).join(", ")}`);
    const description = (p.description || "").replace(/\s+/g, " ").trim();
    if (description) lines.push(`विवरण: ${description.length > 300 ? `${description.slice(0, 297)}...` : description}`);
    lines.push("", "कृपया अधिक जानकारी साझा करें और विज़िट तय करने में मदद करें।");
    return lines.join("\n");
  }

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
