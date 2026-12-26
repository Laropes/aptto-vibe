import { productsOfType } from "@/lib/product-purchase";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories, fetchProducts } from "@/lib/shop";

export const Route = createFileRoute("/categoria/$slug")({
  head: () => ({
    meta: [
      { title: "Categoria — Appto" },
      { name: "description", content: "Veja todos os produtos desta categoria na loja Appto." },
      { property: "og:title", content: "Categoria — Appto" },
      { property: "og:description", content: "Produtos selecionados por categoria na Appto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: products, isLoading } = useQuery({ queryKey: ["products", "physical"], queryFn: async () => productsOfType(await fetchProducts(), false) });

  const category = categories.find((c) => c.slug === slug);
  const list = (products ?? []).filter((p) => p.category_id === category?.id);

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-5">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Início
        </Link>{" "}
        / <span className="text-foreground">{category?.name ?? slug}</span>
      </nav>
      <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{category?.name ?? "Categoria"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {list.length} {list.length === 1 ? "produto" : "produtos"}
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
            Ainda não há produtos nesta categoria.
          </div>
        )}
      </div>
    </div>
  );
}
