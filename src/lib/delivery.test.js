import { describe, expect, it } from "bun:test";
import { deliveryEmailFields, deliveryError, isValidCpf } from "./delivery.ts";

const address = {
  nome: "Cliente de teste", telefone: "11900000000", cep: "01001000", cpf: "52998224725",
  rua: "Rua de teste", numero: "42", complemento: "Bloco B", bairro: "Centro", cidade: "São Paulo / SP",
};

describe("Identificação da entrega", () => {
  it("inclui CPF logo após CEP em ambas as variáveis do template existente", () => {
    const fields = deliveryEmailFields(address, "Rua de teste, 42, Bloco B - Centro, São Paulo / SP");
    expect(fields.cep).toBe("CEP: 01001-000 · CPF: 529.982.247-25");
    expect(fields.endereco).toBe("Rua de teste, 42, Bloco B - Centro, São Paulo / SP — CEP: 01001-000 · CPF: 529.982.247-25");
  });
  it("impede envio sem CPF válido", () => {
    expect(deliveryError({ ...address, cpf: "11111111111" })).toBe("Informe um CPF válido.");
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("529.982.247-24")).toBe(false);
  });
  it("impede envio sem CEP completo", () => {
    expect(deliveryError({ ...address, cep: "01001" })).toBe("Informe um CEP válido com 8 dígitos.");
    expect(deliveryError(address)).toBeNull();
  });
});