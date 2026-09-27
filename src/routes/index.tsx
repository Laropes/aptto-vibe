import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";

import logo from "@/assets/appto-logo-v2.png.asset.json";
import { ProductCard } from "@/components/ProductCard";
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
    ],
  }),
  component: Home,
});

const benefits = [
  { icon: ShieldCheck, title: "Compra segura", text: "Pagamento protegido" },
  { icon: Truck, title: "Entrega rápida", text: "Para todo o Brasil" },
  { icon: CreditCard, title: "Diversos pagamentos", text: "Pix, cartão e mais" },
  { icon: Star, title: "Produtos de qualidade", text: "Selecionados a dedo" },
];

function Home() {
  const { data: products, isLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-5 sm:py-6">
      <section className="brand-gradient overflow-hidden rounded-2xl px-6 py-8 text-header-foreground shadow-float sm:px-10 sm:py-12">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="max-w-xl text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Sparkles className="size-3.5" /> Sua loja online
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Tudo o que você precisa, em um só lugar
            </h1>
            <p className="mt-3 text-sm text-white/80 sm:text-base">
              Compra segura, entrega rápida e diversos pagamentos. Bem-vindo à Appto.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2 sm:justify-start">
              {categories.slice(0, 4).map((c) => (
                <Link
                  key={c.id}
                  to="/categoria/$slug"
                  params={{ slug: c.slug }}
                  className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-card transition-transform hover:-translate-y-0.5"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <img src={logo.url} alt="Appto" className="w-40 drop-shadow-xl sm:w-56" />
        </div>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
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

      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-bold sm:text-2xl">Categorias da loja</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/categoria/$slug"
              params={{ slug: c.slug }}
              className="card-surface flex min-w-36 flex-col items-center gap-2 px-4 py-4 text-center transition-transform hover:-translate-y-1"
            >
              <span className="rounded-full bg-brand/15 px-3 py-2 text-xs font-bold uppercase tracking-wide text-brand">
                {c.name.slice(0, 2)}
              </span>
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 font-display text-xl font-bold sm:text-2xl">Ofertas da Appto</h2>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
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
    </div>
  );
}
