export function getMenuPricing(price: { toString(): string }, discountPercent: number) {
  const discount = Math.min(Math.max(discountPercent, 0), 100);
  const originalPrice = Number(price.toString());
  const finalPrice = Math.round(originalPrice * (1 - discount / 100));

  return {
    discount,
    finalPrice,
    hasDiscount: discount > 0,
  };
}
