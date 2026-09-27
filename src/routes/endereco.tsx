import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AddressFields } from "@/components/AddressFields";
import { Button } from "@/components/ui/button";
import { clearAddress, loadAddress, saveAddress, type Address } from "@/lib/shop";

export const Route = createFileRoute("/endereco")({
  head: () => ({
    meta: [
      { title: "Meu endereço — Appto" },
      { name: "description", content: "Cadastre seu endereço de entrega para agilizar suas compras na Appto." },
      { property: "og:title", content: "Meu endereço — Appto" },
      { property: "og:description", content: "Cadastre seu endereço de entrega na Appto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EnderecoPage,
});

const empty: Address = {
  nome: "",
  telefone: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
};

function EnderecoPage() {
  const [value, setValue] = useState<Address>(empty);
  useEffect(() => setValue(loadAddress() ?? empty), []);

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-1 font-display text-2xl font-bold">Meu endereço</h1>
      <p className="mb-6 text-sm text-muted-foreground">Salvo apenas neste aparelho. Ele aparecerá para confirmação nas suas compras.</p>
      <form
        className="rounded-2xl border bg-card p-5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          saveAddress(value);
          toast.success("Endereço salvo");
        }}
      >
        <AddressFields value={value} onChange={setValue} />
        <div className="mt-5 flex gap-2">
          <Button type="submit" className="flex-1">Salvar endereço</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              clearAddress();
              setValue(empty);
              toast.success("Endereço apagado");
            }}
          >
            Apagar
          </Button>
        </div>
      </form>
    </div>
  );
}
