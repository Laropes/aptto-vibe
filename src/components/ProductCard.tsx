import { Link } from "@tanstack/react-router";
import { ImageOff } from "lucide-react";
import { useState } from "react";

import { CheckoutDialog } from "@/components/CheckoutDialog";
import { ProductBuyButton } from "@/components/ProductBuyButton";
import { isDigitalProduct } from "@/lib/product-purchase";
import { formatPrice, imageUrl, type Product } from "@/lib/shop";

export function ProductCard({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const cover = product.images[0];

  return (
    <div className="group card-surface flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <Link
        to="/produto/$id"
        params={{ id: product.id }}
        aria-label={product.name}
        className="flex aspect-square items-center justify-center overflow-hidden bg-muted"
      >
        {cover ? (
          <img
            src={imageUrl(cover)}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <ImageOff className="size-8 text-muted-foreground" />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3 wrap-anywhere">
        <h3 className="line-clamp-2 text-sm leading-snug">{product.name}</h3>
        <p className="font-display text-lg font-semibold text-price">{formatPrice(product.price)}</p>
        <p className="text-xs font-medium text-brand">{isDigitalProduct(product) ? "Infoproduto · pagamento direto" : "+ frete fixo R$ 17,90"}</p>
        <ProductBuyButton
          product={product}
          className="mt-2 h-auto min-h-9 w-full whitespace-normal px-2 text-center"
          onPhysicalBuy={() => setOpen(true)}
        />
      </div>
      <CheckoutDialog product={product} open={open} onOpenChange={setOpen} />
    </div>
  );
}
