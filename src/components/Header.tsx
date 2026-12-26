import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Menu, MapPin, Moon, Search, Settings, Sun } from "lucide-react";
import { useState } from "react";

import logo from "@/assets/appto-logo-v2.png.asset.json";
import { fetchCategories } from "@/lib/shop";
import { useTheme } from "@/lib/theme";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Header() {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [term, setTerm] = useState("");
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate({ to: "/busca", search: { q: term.trim() } });
  }

  return (
    <header className="sticky top-0 z-40 bg-header text-header-foreground shadow-float">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:gap-5 sm:px-5 sm:py-4">
        <Sheet>
          <SheetTrigger
            className="rounded-md p-2 transition-colors hover:bg-white/10 lg:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <div className="p-5">
              <h2 className="font-display text-lg font-semibold">Categorias</h2>
              <nav className="mt-4 flex flex-col">
                <Link to="/busca" search={{ q: "" }} className="rounded-md px-2 py-2.5 text-sm">Produtos físicos</Link>
                <Link to="/infoprodutos" className="rounded-md px-2 py-2.5 text-sm">Infoprodutos</Link>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to="/categoria/$slug"
                    params={{ slug: c.slug }}
                    className="rounded-md px-2 py-2.5 text-sm transition-colors hover:bg-muted"
                  >
                    {c.name}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-2 border-t pt-4 text-sm">
                <Link to="/endereco" className="rounded-md px-2 py-2 hover:bg-muted">
                  Meu endereço
                </Link>
                <Link to="/admin" className="rounded-md px-2 py-2 hover:bg-muted">
                  Painel de admin
                </Link>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={logo.url} alt="Appto — sua loja online" className="h-10 w-auto sm:h-12" />
          <span className="hidden font-display text-xl font-bold tracking-tight sm:block">Appto</span>
        </Link>

        <form onSubmit={submit} className="flex flex-1 items-center">
          <div className="flex w-full items-center rounded-lg bg-surface pl-4 pr-1 shadow-card">
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="O que você está buscando?"
              className="w-full bg-transparent py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="rounded-md bg-brand p-2 text-brand-foreground transition-opacity hover:opacity-90"
            >
              <Search className="size-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-1">
          <Link
            to="/endereco"
            aria-label="Meu endereço"
            className="hidden rounded-full p-2.5 transition-colors hover:bg-white/10 sm:block"
          >
            <MapPin className="size-5" />
          </Link>
          <button
            onClick={toggle}
            aria-label="Mudar cor do site"
            className="rounded-full p-2.5 transition-colors hover:bg-white/10"
          >
            {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link
            to="/admin"
            aria-label="Painel de admin"
            className="flex items-center gap-1.5 rounded-full p-2.5 text-xs font-medium transition-colors hover:bg-white/10"
          >
            <Settings className="size-5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>

      <nav aria-label="Tipos de produtos" className="flex gap-2 border-t border-border bg-card px-3 py-2 text-sm text-foreground lg:hidden">
        <Link to="/busca" search={{ q: "" }} className="rounded-full px-3 py-1.5 hover:bg-muted">Produtos físicos</Link>
        <Link to="/infoprodutos" className="rounded-full px-3 py-1.5 font-semibold hover:bg-muted">Infoprodutos</Link>
      </nav>
      <nav className="hidden border-t border-border bg-card text-foreground lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 py-1.5 text-sm">
          <Link to="/" className="rounded-full px-3 py-1.5 font-semibold hover:bg-muted">
            Início
          </Link>
          <Link to="/busca" search={{ q: "" }} className="rounded-full px-3 py-1.5 hover:bg-muted">
            Produtos físicos
          </Link>
          <Link to="/infoprodutos" className="rounded-full px-3 py-1.5 font-semibold hover:bg-muted">Infoprodutos</Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/categoria/$slug"
              params={{ slug: c.slug }}
              className="whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-muted"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
