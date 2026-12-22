export function assertAdminAccess(role: unknown, error: unknown) {
  if (error || role !== true) throw new Error("Acesso administrativo não autorizado");
}
