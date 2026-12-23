import { supabase } from "@/integrations/supabase/client";

export function normalizeWhatsapp(value: string): string | null {
  if (!value.trim()) return null;
  if (/[^\d\s()+.-]/.test(value)) throw new Error("Informe um número de WhatsApp válido com DDD.");
  let digits = value.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  if (!/^55\d{10,11}$/.test(digits)) throw new Error("Informe um número brasileiro de WhatsApp com DDD.");
  return digits;
}

export function whatsappLink(number: string | null): string | null {
  return number ? `https://wa.me/${number}` : null;
}

export async function fetchStoreContact(): Promise<string | null> {
  const { data, error } = await supabase.from("store_settings").select("whatsapp_number").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data?.whatsapp_number ?? null;
}
