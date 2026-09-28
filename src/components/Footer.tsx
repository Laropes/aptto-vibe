import { Link } from "@tanstack/react-router";
import { CreditCard, Mail, MapPin, ShieldCheck, Truck } from "lucide-react";

import logo from "@/assets/appto-logo-v2.png.asset.json";

export const STORE = {
  razaoSocial: "Laropes",
  cnpj: "002-5676",
  endereco: "São Paulo - SP, Brasil",
  email: "gerebokslaropes@gmail.com",
};

export function Footer() {
  return (
    <footer className="mt-16 bg-header text-header-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src={logo.url} alt="Appto" className="h-16 w-auto rounded-lg bg-surface p-1.5" />
          <p className="mt-3 text-sm text-white/70">
            Tudo o que você precisa, em um só lugar.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Institucional</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>
              <Link to="/politica-de-privacidade" className="hover:text-white">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link to="/termos-de-servico" className="hover:text-white">
                Termos de Serviço
              </Link>
            </li>
            <li>
              <Link to="/trocas-e-devolucoes" className="hover:text-white">
                Política de Trocas e Devoluções
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Entre em contato</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0" />
              <a href={`mailto:${STORE.email}`} className="hover:text-white">
                {STORE.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {STORE.endereco}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Compre com segurança</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand" /> Compra segura
            </li>
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-brand" /> Entrega rápida
            </li>
            <li className="flex items-center gap-2">
              <CreditCard className="size-4 text-brand" /> Diversos pagamentos
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-6">
        <div className="mx-auto max-w-7xl space-y-1 text-xs leading-relaxed text-white/60">
          <p>
            {STORE.razaoSocial} — CNPJ {STORE.cnpj}
          </p>
          <p>Endereço: {STORE.endereco}</p>
          <p>E-mail de contato e suporte: {STORE.email}</p>
          <p>
            Preços e condições de pagamento exclusivos para compras neste site. Imagens ilustrativas.
            © {new Date().getFullYear()} Appto. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
