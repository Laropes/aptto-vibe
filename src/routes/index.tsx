import { productsOfType } from "@/lib/product-purchase";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CreditCard, Gamepad2, HeartPulse, House, Laptop, LayoutGrid, ShieldCheck, Shirt, Star, Truck } from "lucide-react";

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
    <div className="home-storefront mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
      <Banner />

      <section id="categorias" aria-labelledby="categories-title" className="mt-6 scroll-mt-40 sm:mt-8">
        <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id="categories-title" className="home-section-title font-display text-xl font-semibold uppercase tracking-tight sm:text-3xl">
          Categorias
        </h2>
        <Link to="/busca" search={{ q: "" }} className="home-all-link">Ver todas <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        <div className="home-categories flex gap-3 overflow-x-auto pb-3 sm:gap-4">
          {categories.map((c) => {
            const Icon = /eletr/i.test(c.name) ? Laptop : /esporte|lazer/i.test(c.name) ? Gamepad2 : /moda/i.test(c.name) ? Shirt : /casa|cozinha/i.test(c.name) ? House : /beleza|saúde/i.test(c.name) ? HeartPulse : LayoutGrid;
            return (
            <Link
              key={c.id}
              to="/categoria/$slug"
              params={{ slug: c.slug }}
              className="home-category-card flex shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-border/40 bg-card px-2 py-4 text-center shadow-card transition-transform hover:-translate-y-1 sm:px-4 sm:py-5"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-price sm:size-18">
                <Icon className="size-7 sm:size-9" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold leading-tight sm:text-base">{c.name}</span>
            </Link>
          ); })}
        </div>
      </section>

      <section id="ofertas" aria-labelledby="offers-title" className="mt-5 scroll-mt-40 sm:mt-7">
        <ProductTypeNav />
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id="offers-title" className="home-section-title font-display text-xl font-semibold tracking-tight sm:text-3xl">Ofertas da Appto</h2>
          <Link to="/busca" search={{ q: "" }} className="home-all-link">Ver todas <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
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
