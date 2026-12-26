import { Button } from "@/components/ui/button";
import { directPaymentUrl, purchaseRules } from "@/lib/product-purchase";
import type { Product } from "@/lib/shop";

export function ProductBuyButton({ product, onPhysicalBuy, className, label = "Comprar" }: {
  product: Product; onPhysicalBuy: () => void; className?: string; label?: string;
}) {
  if (purchaseRules(product).digital) {
    const url = directPaymentUrl(product);
    return url ? <Button asChild className={className}><a href={url}>{label}</a></Button>
      : <Button disabled className={className}>Pagamento indisponível</Button>;
  }
  return <Button className={className} onClick={onPhysicalBuy}>{label}</Button>;
}
