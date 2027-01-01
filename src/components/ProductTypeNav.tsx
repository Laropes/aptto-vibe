import { Link } from "@tanstack/react-router";
import { BookOpen, Package } from "lucide-react";

export function ProductTypeNav({ digital = false }: { digital?: boolean }) {
  const itemClass = "flex min-w-0 items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition-colors hover:bg-catalog-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:text-base";
  return (
    <nav aria-label="Tipos de produtos" className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-catalog-blue p-2 text-catalog-foreground shadow-card">
      <Link to="/" aria-current={!digital ? "page" : undefined} className={`${itemClass} ${!digital ? "bg-catalog-foreground/20" : ""}`}>
        <Package className="size-5 shrink-0" aria-hidden="true" />
        Produtos físicos
      </Link>
      <Link to="/infoprodutos" aria-current={digital ? "page" : undefined} className={`${itemClass} ${digital ? "bg-catalog-foreground/20" : ""}`}>
        <BookOpen className="size-5 shrink-0" aria-hidden="true" />
        Infoprodutos
      </Link>
    </nav>
  );
}