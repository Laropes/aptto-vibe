import { productsOfType } from "@/lib/product-purchase";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProducts } from "@/lib/shop";

export const Route = createFileRoute("/busca")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Buscar produtos — Appto" },
      { name: "description", content: "Pesquise produtos na loja Appto e compre com segurança." },
      { property: "og:title", content: "Buscar produtos — Appto" },
      { property: "og:description", content: "Encontre o que você precisa na Appto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function SearchPage() {
  const { q } = Route.useSearch();
  const { data: products, isLoading } = useQuery({ queryKey: ["products", "physical"], queryFn: async () => productsOfType(await fetchProducts(), false) });

  const term = normalize(q.trim());
  const list = (products ?? []).filter(
    (p) => !term || normalize(p.name).includes(term) || normalize(p.description).includes(term),
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-5">
      <h1 className="font-display text-2xl font-bold">
        {q ? `Resultados para "${q}"` : "Todos os produtos"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {list.length} {list.length === 1 ? "produto encontrado" : "produtos encontrados"}
      </p>

      <div className="mt-5">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="card-surface p-10 text-center text-sm text-muted-foreground">
            Nenhum produto encontrado. Tente outra palavra.
          </div>
        )}
      </div>
    </div>
  );
}
