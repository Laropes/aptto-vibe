import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeWhatsapp } from "./store-contact";

export const saveStoreContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ number: z.string().max(30).transform(normalizeWhatsapp) }).parse(data))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("store_settings").upsert({ id: 1, whatsapp_number: data.number });
    if (error) throw new Error(error.message);
    return { number: data.number };
  });
