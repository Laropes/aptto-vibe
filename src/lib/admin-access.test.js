import { describe, it, expect } from "bun:test";
import { assertAdminAccess } from "./admin-access.ts";

describe("Permissão administrativa", () => {
  it("permite apenas papel administrativo verificado", () => {
    expect(() => assertAdminAccess(true, null)).not.toThrow();
    for (const value of [false, null, undefined, "admin", "true", 1]) {
      expect(() => assertAdminAccess(value, null)).toThrow("Acesso administrativo não autorizado");
    }
  });
  it("nega acesso se a verificação da Cloud falhar", () => {
    expect(() => assertAdminAccess(true, { message: "failure" })).toThrow();
  });
});
