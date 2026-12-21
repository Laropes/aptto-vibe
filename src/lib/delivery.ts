export type DeliveryDetails = {
  nome: string;
  telefone: string;
  cep: string;
  cpf?: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
};

export function isValidCpf(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
  for (const length of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(digits[i]) * (length + 1 - i);
    const check = (sum * 10) % 11 % 10;
    if (check !== Number(digits[length])) return false;
  }
  return true;
}

export function formatCpf(value: string) {
  return value.replace(/\D/g, "").slice(0, 11)
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
}

export function deliveryError(a: DeliveryDetails): string | null {
  if (![a.nome, a.telefone, a.cep, a.rua, a.numero, a.bairro, a.cidade].every(v => v.trim())) {
    return "Preencha todos os dados de entrega.";
  }
  if (!/^\d{8}$/.test(a.cep.replace(/\D/g, ""))) return "Informe um CEP válido com 8 dígitos.";
  if (!isValidCpf(a.cpf ?? "")) return "Informe um CPF válido.";
  return null;
}

// Keep these details in both variables used by existing EmailJS templates.
export function deliveryEmailFields(a: DeliveryDetails, streetAddress: string) {
  const digits = a.cep.replace(/\D/g, "");
  const identification = `CEP: ${digits.slice(0, 5)}-${digits.slice(5)} · CPF: ${formatCpf(a.cpf ?? "")}`;
  return {
    from_name: a.nome,
    telefone: a.telefone,
    endereco: `${streetAddress} — ${identification}`,
    cep: identification,
    cpf: formatCpf(a.cpf ?? ""),
  };
}