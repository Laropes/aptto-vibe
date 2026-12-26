import { describe, expect, it } from "bun:test";
import { purchaseRules, productsOfType, directPaymentUrl } from "./product-purchase.ts";

describe("Compra de infoprodutos", () => {
  it("não cobra frete e total é somente o preço", () => {
    expect(purchaseRules({ is_digital: true, price: 100 })).toMatchObject({ shipping: 0, total: 100 });
  });
  it("não solicita endereço nem CPF", () => {
    expect(purchaseRules({ is_digital: true, price: 100 })).toMatchObject({ requiresDelivery: false, requiresCpf: false });
  });
  it("mantém frete e dados de entrega dos produtos físicos", () => {
    expect(purchaseRules({ is_digital: false, price: 100 })).toMatchObject({ shipping: 17.9, total: 117.9, requiresDelivery: true, requiresCpf: true });
  });
  it("não mistura as duas abas e trata os produtos antigos como físicos", () => {
    const products = [{ id: "fisico", is_digital: false }, { id: "digital", is_digital: true }, { id: "antigo" }];
    expect(productsOfType(products, true).map(p => p.id)).toEqual(["digital"]);
    expect(productsOfType(products, false).map(p => p.id)).toEqual(["fisico", "antigo"]);
  });
  it("usa diretamente o link de pagamento e recusa links inseguros", () => {
    expect(directPaymentUrl({ payment_link: "https://pagamento.example/curso" })).toBe("https://pagamento.example/curso");
    expect(directPaymentUrl({ payment_link: "javascript:alert(1)" })).toBeNull();
    expect(directPaymentUrl({ payment_link: "" })).toBeNull();
  });
});
