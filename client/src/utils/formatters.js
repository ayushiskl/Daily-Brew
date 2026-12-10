export function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(price, mrp, explicitDiscount) {
  if (typeof explicitDiscount === "number" && explicitDiscount >= 0) {
    return explicitDiscount;
  }
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
