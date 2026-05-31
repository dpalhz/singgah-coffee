import { formatPrice } from "@/lib/format";
import { getMenuPricing } from "@/lib/menu";

export function HomeMenuPrice({
  price,
  discountPercent,
}: {
  price: { toString(): string };
  discountPercent: number;
}) {
  const pricing = getMenuPricing(price, discountPercent);

  if (!pricing.hasDiscount) {
    return <p className="mt-2 font-bold">{formatPrice(price.toString())}</p>;
  }

  return (
    <div className="mt-2">
      <p className="font-black text-[var(--danger-ink)]">
        {formatPrice(String(pricing.finalPrice))}
      </p>
      <p className="subtle text-xs font-bold line-through">{formatPrice(price.toString())}</p>
    </div>
  );
}
