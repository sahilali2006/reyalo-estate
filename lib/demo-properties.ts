// Sample properties shown only when the live listing service is unavailable.
export type PropertyRecord = {
  _id: string;
  title: string;
  listingType: "sell" | "rent";
  propertyType: string;
  city: string;
  locality: string;
  expectedPrice: number;
  size: string;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  amenities?: string[];
  images?: { url: string }[];
  videos?: { url: string }[];
  featured?: boolean;
  referenceCode?: string;
};

export const demoProperties: PropertyRecord[] = [
  { _id: "demo-buy-house", title: "The quiet corner house", listingType: "sell", propertyType: "House / Villa", city: "Lucknow", locality: "Sushant Golf City", expectedPrice: 12500000, size: "2,450 sq ft", bedrooms: 4, bathrooms: 4, referenceCode: "RE-1048", description: "A spacious corner house with a private front lawn, a covered parking bay and plenty of natural light. Quiet street, close to schools, markets and the main road.", amenities: ["Parking", "Lawn", "Power backup", "24x7 water", "Modular kitchen"], images: [{ url: "/images/house-corner.webp" }, { url: "/images/house-family.webp" }] },
  { _id: "demo-buy-apartment", title: "A little closer to the Ganga", listingType: "sell", propertyType: "Flat / Apartment", city: "Varanasi", locality: "Assi", expectedPrice: 8200000, size: "1,680 sq ft", bedrooms: 3, bathrooms: 3, referenceCode: "RE-1036", description: "A bright 3 BHK apartment in a well-kept society, a short distance from the Assi ghat. Balcony on two sides and a quiet, ventilated layout.", amenities: ["Lift", "Parking", "Security", "Power backup", "Balcony"], images: [{ url: "/images/apartment-varanasi.webp" }] },
  { _id: "demo-rent-apartment", title: "Room for your next chapter", listingType: "rent", propertyType: "Flat / Apartment", city: "Lucknow", locality: "Indira Nagar", expectedPrice: 28500, size: "1,050 sq ft", bedrooms: 2, bathrooms: 2, referenceCode: "RE-0984", description: "A 2 BHK flat for rent in a gated complex with a garden and swimming pool. Close to markets, schools and public transport.", amenities: ["Lift", "Parking", "Swimming pool", "Garden", "Security"], images: [{ url: "/images/apartment-rent.webp" }] },
  { _id: "demo-rent-commercial", title: "A storefront on the move", listingType: "rent", propertyType: "Commercial space", city: "Ghazipur", locality: "Ghazipur City", expectedPrice: 45000, size: "920 sq ft", referenceCode: "RE-0962", description: "A ground-floor shop on a busy road with excellent footfall and a wide glass frontage. Suitable for retail, a showroom or a clinic.", amenities: ["Main road facing", "Parking nearby", "Electricity connection"], images: [{ url: "/images/storefront.svg" }] },
  { _id: "demo-buy-plot", title: "A plot with room to grow", listingType: "sell", propertyType: "Plot / Land", city: "Ghazipur", locality: "Mahubia Bagh", expectedPrice: 2450000, size: "1,800 sq ft", referenceCode: "RE-1021", description: "A clear, boundary-marked residential plot in a developing area with road access. Ideal for building your own home.", amenities: ["Road access", "Boundary marked", "Water and electricity nearby"], images: [{ url: "/images/plot-land.webp" }] },
];
