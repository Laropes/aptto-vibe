import { createServerFn } from "@tanstack/react-start";

const ADMIN_PASSWORD = "400400";

function check(password: string) {
  if (password !== ADMIN_PASSWORD) throw new Error("Senha incorreta");
}

export const verifyAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }) => {
    check(data.password);
    return { ok: true as const };
  });

export const uploadProductImage = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string; fileName: string; contentType: string; base64: string }) => data)
  .handler(async ({ data }) => {
    check(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const binary = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    const ext = (data.fileName.split(".").pop() ?? "jpg").toLowerCase();
    const path = `${crypto.randomUUID()}.${ext}`;

    const { error } = await supabaseAdmin.storage
      .from("product-images")
      .upload(path, binary, { contentType: data.contentType || "image/jpeg" });
    if (error) throw new Error(error.message);

    return { path };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      password: string;
      id?: string;
      name: string;
      description: string;
      price: number;
      payment_link: string;
      images: string[];
      category_id: string | null;
    }) => data,
  )
  .handler(async ({ data }) => {
    check(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const row = {
      name: data.name,
      description: data.description,
      price: data.price,
      payment_link: data.payment_link,
      images: data.images,
      category_id: data.category_id,
    };
    const query = data.id
      ? supabaseAdmin.from("products").update(row).eq("id", data.id)
      : supabaseAdmin.from("products").insert(row);
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string; id: string }) => data)
  .handler(async ({ data }) => {
    check(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const saveCategory = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string; name: string }) => data)
  .handler(async ({ data }) => {
    check(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const slug = data.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const { error } = await supabaseAdmin.from("categories").insert({ name: data.name, slug });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string; id: string }) => data)
  .handler(async ({ data }) => {
    check(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
