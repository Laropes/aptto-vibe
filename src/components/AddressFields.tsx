import type { Address } from "@/lib/shop";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCpf } from "@/lib/delivery";

export function AddressFields({
  value,
  onChange,
  collectCpf = false,
}: {
  value: Address;
  onChange: (next: Address) => void;
  collectCpf?: boolean;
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
      {collectCpf && (
        <div className="grid gap-1.5">
          <Label htmlFor="cpf">CPF</Label>
          <Input id="cpf" value={value.cpf ?? ""} onChange={(e) => set("cpf", formatCpf(e.target.value))}
            placeholder="000.000.000-00" inputMode="numeric" autoComplete="off" required maxLength={14} />
          <p className="text-xs text-muted-foreground">Enviado com o CEP para identificar seu pedido. Não fica salvo neste aparelho.</p>
        </div>
      )}
      <div className="grid gap-1.5">
        <Label htmlFor="rua">Rua / Avenida</Label>
        <Input
          id="rua"
          value={value.rua}
          onChange={(e) => set("rua", e.target.value)}
          placeholder="Rua das Flores"
          required
          maxLength={150}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="numero">Número</Label>
          <Input
            id="numero"
            value={value.numero}
            onChange={(e) => set("numero", e.target.value)}
            placeholder="123"
            required
            maxLength={20}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="complemento">Complemento (opcional)</Label>
          <Input
            id="complemento"
            value={value.complemento}
            onChange={(e) => set("complemento", e.target.value)}
            placeholder="Apto 42, bloco B..."
            maxLength={80}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="bairro">Bairro</Label>
          <Input
            id="bairro"
            value={value.bairro}
            onChange={(e) => set("bairro", e.target.value)}
            placeholder="Centro"
            required
            maxLength={80}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="cidade">Cidade / UF</Label>
          <Input
            id="cidade"
            value={value.cidade}
            onChange={(e) => set("cidade", e.target.value)}
            placeholder="São Paulo / SP"
            required
            maxLength={80}
          />
        </div>
      </div>
    </div>
  );
}
