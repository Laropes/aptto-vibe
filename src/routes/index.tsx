import { productsOfType } from "@/lib/product-purchase";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, ShieldCheck, Star, Truck } from "lucide-react";

import { Banner } from "@/components/Banner";
import { ProductCard } from "@/components/ProductCard";
import { ProductTypeNav } from "@/components/ProductTypeNav";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories, fetchProducts } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Appto — Sua loja online | Compra segura e entrega rápida" },
      {
        name: "description",
        content:
          "Eletrônicos, casa, moda, beleza e mais na Appto. Compra segura, entrega rápida e diversos pagamentos.",
      },
      { property: "og:title", content: "Appto — Sua loja online" },
      {
        property: "og:description",
        content: "Tudo o que você precisa, em um só lugar. Compra segura e entrega rápida.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

const benefits = [
  { icon: ShieldCheck, title: "Compra segura", text: "Pagamento protegido" },
  { icon: Truck, title: "Entrega rápida", text: "Frete fixo para todo o Brasil" },
  { icon: CreditCard, title: "Diversos pagamentos", text: "Pix, cartão e mais" },
  { icon: Star, title: "Produtos de qualidade", text: "Selecionados a dedo" },
];

function Home() {
  const { data: products, isLoading } = useQuery({ queryKey: ["products", "physical"], queryFn: async () => productsOfType(await fetchProducts(), false) });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-5 sm:py-6">
      <Banner />

      <section className="mt-8">
        <h2 className="mb-4 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
          Categorias
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/categoria/$slug"
              params={{ slug: c.slug }}
              className="card-surface flex min-w-32 flex-col items-center gap-2.5 rounded-xl px-4 py-5 text-center transition-transform hover:-translate-y-1 sm:min-w-36"
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-brand/15 font-display text-xl font-bold text-brand">
                {c.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <ProductTypeNav />
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">Ofertas da Appto</h2>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="card-surface p-10 text-center">
            <p className="font-display text-lg font-semibold">Nenhum produto por aqui ainda</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre os primeiros produtos no painel de admin (engrenagem no topo).
            </p>
          </div>
        )}
      </section>

      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {benefits.map((b) => (
          <div key={b.title} className="card-surface flex items-center gap-3 p-3.5">
            <div className="rounded-full bg-brand/15 p-2.5 text-brand">
              <b.icon className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">{b.title}</p>
              <p className="text-xs text-muted-foreground">{b.text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
