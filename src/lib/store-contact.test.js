import { describe, expect, it } from "bun:test";
import { normalizeWhatsapp, whatsappLink } from "./store-contact.ts";

describe("Contato WhatsApp", () => {
  it("adiciona o código brasileiro ao telefone com DDD", () => {
    expect(normalizeWhatsapp("(11) 91234-5678")).toBe("5511912345678");
    expect(normalizeWhatsapp("+55 (11) 91234-5678")).toBe("5511912345678");
  });
  it("remove o número e não gera link quando vazio", () => {
    expect(normalizeWhatsapp("")).toBeNull();
    expect(whatsappLink(null)).toBeNull();
  });
  it("abre uma conversa no número configurado", () => {
    expect(whatsappLink("5511912345678")).toBe("https://wa.me/5511912345678");
  });
  it("rejeita número incompleto ou conteúdo que não seja telefone", () => {
    expect(() => normalizeWhatsapp("123")).toThrow();
    expect(() => normalizeWhatsapp("https://example.com")).toThrow();
  });
});
