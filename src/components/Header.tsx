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
    <header className="sticky top-0 z-40 border-b border-border/70 bg-surface text-foreground shadow-card">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-3 px-4 py-3 sm:gap-x-4 sm:px-6 sm:py-4 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
        <Sheet>
          <SheetTrigger
            className="col-start-3 row-start-1 rounded-full p-2 transition-colors hover:bg-muted lg:hidden"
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

        <Link to="/" className="col-start-1 row-start-1 flex w-fit shrink-0 items-center gap-2">
          <img src={logo.url} alt="Appto — sua loja online" className="h-10 w-auto sm:h-12" />
          <span className="font-display text-2xl font-semibold tracking-tight text-price sm:text-3xl">Appto</span>
        </Link>

        <form onSubmit={submit} className="col-span-3 row-start-2 flex min-w-0 items-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <div className="flex w-full items-center rounded-full border border-border/40 bg-muted pl-5 pr-2">
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="O que você está buscando?"
              aria-label="Pesquisar produtos"
              className="min-w-0 w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="shrink-0 rounded-full p-2 text-price transition-colors hover:bg-brand/15"
            >
              <Search className="size-4" />
            </button>
          </div>
        </form>

        <div className="col-start-2 row-start-1 flex items-center gap-1 lg:col-start-3">
          <Link
            to="/endereco"
            aria-label="Meu endereço"
            className="hidden rounded-full p-2.5 transition-colors hover:bg-muted sm:block"
          >
            <MapPin className="size-5" />
          </Link>
          <button
            onClick={toggle}
            aria-label="Mudar cor do site"
            className="rounded-full p-2.5 transition-colors hover:bg-muted"
          >
            {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link
            to="/admin"
            aria-label="Painel de admin"
            className="flex items-center gap-1.5 rounded-full p-2.5 text-xs font-medium transition-colors hover:bg-muted"
          >
            <Settings className="size-5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>

      <nav className="hidden border-t border-border bg-card text-foreground lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 py-1.5 text-sm">
          <Link to="/" className="rounded-full px-3 py-1.5 font-semibold hover:bg-muted">
            Início
          </Link>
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
