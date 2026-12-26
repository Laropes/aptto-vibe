import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const idSchema = z.object({ id: z.string().uuid() });

export const verifyAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error: claimError } = await context.supabase.rpc("claim_store_admin");
    if (claimError) return { ok: false };
    const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { ok: !error && data === true };
  });

export const uploadProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({
    fileName: z.string().min(1).max(200),
    contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]),
    base64: z.string().min(1).max(7 * 1024 * 1024),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const binary = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    if (binary.byteLength > 5 * 1024 * 1024) throw new Error("Foto acima de 5MB");
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" }[data.contentType];
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await context.supabase.storage.from("product-images").upload(path, binary, { contentType: data.contentType });
    if (error) throw new Error(error.message);
    const { data: preview, error: previewError } = await context.supabase.storage.from("product-images").createSignedUrl(path, 3600);
    if (previewError) throw new Error(previewError.message);
    return { path, previewUrl: preview.signedUrl };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({
    is_digital: z.boolean().default(false),
    id: z.string().uuid().optional(), name: z.string().trim().min(1).max(150),
    description: z.string().max(3000), price: z.number().finite().positive(),
    payment_link: z.union([z.literal(""), z.string().url().refine((url) => /^https?:\/\//.test(url))]),
    images: z.array(z.string().min(1).max(2048)).min(1).max(30), category_id: z.string().uuid().nullable(),
  }).refine((row) => !row.is_digital || !!row.payment_link, { message: "Informe o link de pagamento do infoproduto", path: ["payment_link"] }).parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const { id, ...row } = data;
    const query = id ? context.supabase.from("products").update(row).eq("id", id) : context.supabase.from("products").insert(row);
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => idSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ name: z.string().trim().min(1).max(60) }).parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const slug = data.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const { error } = await context.supabase.from("categories").insert({ name: data.name, slug });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => idSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
