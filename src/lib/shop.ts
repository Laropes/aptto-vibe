import { supabase } from "@/integrations/supabase/client";

export type Category = { id: string; name: string; slug: string };

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  payment_link: string;
  is_digital: boolean;
  images: string[];
  category_id: string | null;
  created_at: string;
};

export type Address = {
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

export function formatAddress(a: Address) {
  const comp = a.complemento ? `, ${a.complemento}` : "";
  return `${a.rua}, ${a.numero}${comp} - ${a.bairro}, ${a.cidade}`;
}

export const ADDRESS_KEY = "appto-endereco";

export function loadAddress(): Address | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADDRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Address & { endereco?: string };
    // Migra endereços antigos (campo único "endereco") para o formato novo
    if (parsed.endereco && !parsed.rua) {
      return { ...parsed, rua: parsed.endereco, numero: "", complemento: "", bairro: "", cidade: "" };
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAddress(address: Address) {
  // CPF is collected for each purchase, not kept on the device.
  const { cpf: _cpf, ...deliveryAddress } = address;
  localStorage.setItem(ADDRESS_KEY, JSON.stringify(deliveryAddress));
}

export function clearAddress() {
  localStorage.removeItem(ADDRESS_KEY);
}

export function imageUrl(path: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `/api/public/img/${path}`;
}

export { SHIPPING_FEE } from "./product-purchase";

export function formatPrice(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from("categories").select("id, name, slug").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Product) ?? null;
}
