import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/ProductCard";
import { ProductTypeNav } from "@/components/ProductTypeNav";
import { fetchProducts } from "@/lib/shop";
import { productsOfType } from "@/lib/product-purchase";

const options = { queryKey: ["products", "digital"], queryFn: async () => productsOfType(await fetchProducts(), true) };

export const Route = createFileRoute("/infoprodutos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  head: () => ({ meta: [
    { title: "Infoprodutos — Appto" },
    { name: "description", content: "Conheça os infoprodutos da Appto e siga diretamente ao pagamento." },
    { property: "og:title", content: "Infoprodutos — Appto" },
    { property: "og:description", content: "Produtos digitais com pagamento direto na Appto." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  errorComponent: () => <div className="mx-auto max-w-7xl p-6"><p>Não foi possível carregar os infoprodutos. Tente novamente.</p><Link to="/">Voltar à loja</Link></div>,
  notFoundComponent: () => <p className="p-6">Página não encontrada.</p>,
  component: Infoproducts,
});

function Infoproducts() {
  const { data: products } = useSuspenseQuery(options);
  return <div className="mx-auto max-w-7xl px-3 py-6 sm:px-5">
    <ProductTypeNav digital />
    <h1 className="font-display text-2xl font-bold sm:text-3xl">Infoprodutos</h1>
    <p className="mt-2 text-sm text-muted-foreground">Conteúdos e produtos digitais. Escolha o seu e siga direto para o pagamento.</p>
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
    {!products.length && <div className="card-surface mt-4 p-10 text-center text-muted-foreground">Nenhum infoproduto disponível no momento.</div>}
  </div>;
}
