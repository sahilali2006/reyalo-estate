export function formatPrice(price: number, rent: boolean) {
  const inr = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
  if (rent) return `${inr(price)} / mo`;
  if (price >= 10_000_000) return `₹${(price / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (price >= 100_000) return `₹${(price / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return inr(price);
}
