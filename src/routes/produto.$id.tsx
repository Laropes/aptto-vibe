import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, CreditCard, ImageOff, ShieldCheck, Truck } from "lucide-react";
import { useEffect, useState } from "react";

import { CheckoutDialog } from "@/components/CheckoutDialog";
import { ProductCard } from "@/components/ProductCard";
import { ProductBuyButton } from "@/components/ProductBuyButton";
import { isDigitalProduct } from "@/lib/product-purchase";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProduct, fetchProducts, formatPrice, imageUrl } from "@/lib/shop";

export const Route = createFileRoute("/produto/$id")({
  head: () => ({
    meta: [
      { title: "Produto — Appto" },
      { name: "description", content: "Detalhes do produto, fotos, preço e compra segura na Appto." },
      { property: "og:title", content: "Produto — Appto" },
      { property: "og:description", content: "Compre com segurança na Appto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
  });
  const { data: all = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });

  useEffect(() => {
    setActive(0);
  }, [id]);

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-6 px-3 py-6 sm:px-5 lg:grid-cols-2">
        <Skeleton className="aspect-square rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Produto não encontrado</h1>
        <Link to="/" className="mt-4 inline-block text-sm text-brand underline">
          Voltar à loja
        </Link>
      </div>
    );
  }

  const related = all.filter((p) => p.id !== product.id && isDigitalProduct(p) === isDigitalProduct(product) && p.category_id === product.category_id).slice(0, 5);
  const currentImage = Math.min(active, Math.max(product.images.length - 1, 0));
  const cover = product.images[currentImage];

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-5 sm:py-6">
      <div className="card-surface grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-muted">
            {cover ? (
              <img src={imageUrl(cover)} alt={`Foto ${currentImage + 1} de ${product.name}`} className="size-full object-contain" />
            ) : (
              <ImageOff className="size-10 text-muted-foreground" />
            )}
            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={() => setActive((currentImage - 1 + product.images.length) % product.images.length)}
                  className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/95 text-foreground shadow-card transition-colors hover:bg-surface"
                >
                  <ChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima foto"
                  onClick={() => setActive((currentImage + 1) % product.images.length)}
                  className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/95 text-foreground shadow-card transition-colors hover:bg-surface"
                >
                  <ChevronRight className="size-6" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-header/90 px-3 py-1 text-xs font-medium text-header-foreground">
                  Foto {currentImage + 1} de {product.images.length}
                </span>
              </>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Fotos do produto">
              {product.images.map((img, i) => (
                <button
                  type="button"
                  key={img}
                  aria-label={`Ver foto ${i + 1} de ${product.name}`}
                  aria-pressed={i === currentImage}
                  onClick={() => setActive(i)}
                  className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition-colors sm:size-24 ${
                    i === currentImage ? "border-brand" : "border-transparent hover:border-muted-foreground"
                  }`}
                >
                  <img src={imageUrl(img)} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col wrap-anywhere">
          <h1 className="font-display text-2xl font-bold leading-snug sm:text-3xl">{product.name}</h1>
          <p className="mt-4 font-display text-4xl font-bold text-price">{formatPrice(product.price)}</p>
          <p className="mt-1 text-sm text-success">Em até 12x no cartão ou à vista no Pix</p>
          {!isDigitalProduct(product) && <p className="mt-1 text-sm font-medium text-brand">
            Frete fixo de R$ 17,90 — total {formatPrice(product.price + 17.9)}
          </p>}

          {product.description && (
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-6 grid gap-2 text-sm">
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand" /> Compra 100% segura
            </p>
            {!isDigitalProduct(product) && <p className="flex items-center gap-2">
              <Truck className="size-4 text-brand" /> Frete fixo de R$ 17,90 para todo o Brasil
            </p>}
            <p className="flex items-center gap-2">
              <CreditCard className="size-4 text-brand" /> Pix, cartão e boleto
            </p>
          </div>

          <ProductBuyButton product={product} label="Comprar agora" className="mt-6 h-12 text-base" onPhysicalBuy={() => setOpen(true)} />
          <p className="mt-2 text-xs text-muted-foreground">
            {isDigitalProduct(product) ? "Infoproduto: você segue diretamente para a página de pagamento." : "Você informa o endereço de entrega e depois é levado ao pagamento."}
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-xl font-bold">Quem viu, viu também</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <CheckoutDialog product={product} open={open} onOpenChange={setOpen} />
    </div>
  );
}
