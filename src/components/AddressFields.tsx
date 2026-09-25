import type { Address } from "@/lib/shop";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AddressFields({
  value,
  onChange,
}: {
  value: Address;
  onChange: (next: Address) => void;
}) {
  function set(key: keyof Address, v: string) {
    onChange({ ...value, [key]: v });
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="nome">Nome completo</Label>
        <Input id="nome" value={value.nome} onChange={(e) => set("nome", e.target.value)} required maxLength={120} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="telefone">Telefone / WhatsApp</Label>
          <Input
            id="telefone"
            value={value.telefone}
            onChange={(e) => set("telefone", e.target.value)}
            placeholder="(11) 90000-0000"
            required
            maxLength={30}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="cep">CEP</Label>
          <Input
            id="cep"
            value={value.cep}
            onChange={(e) => set("cep", e.target.value)}
            placeholder="00000-000"
            required
            maxLength={12}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="endereco">Endereço completo</Label>
        <Input
          id="endereco"
          value={value.endereco}
          onChange={(e) => set("endereco", e.target.value)}
          placeholder="Rua, número, complemento, bairro, cidade/UF"
          required
          maxLength={300}
        />
      </div>
    </div>
  );
}
