import { isDigitalProduct, productsOfType } from "@/lib/product-purchase";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminContact } from "@/components/AdminContact";
import { toast } from "sonner";
import { Lock, Trash2, Pencil, Upload, X, Plus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  verifyAdmin,
  uploadProductImage,
  saveProduct,
  deleteProduct,
  saveCategory,
  deleteCategory,
} from "@/lib/admin.functions";
import {
  fetchCategories,
  fetchProducts,
  formatPrice,
  imageUrl,
  type Category,
  type Product,
} from "@/lib/shop";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel de admin — Appto" },
      { name: "description", content: "Área restrita para gerenciar produtos e categorias da Appto." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Painel de admin — Appto" },
      { property: "og:description", content: "Área restrita da loja Appto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

type Form = {
  id?: string;
  name: string;
  description: string;
  price: string;
  payment_link: string;
  images: string[];
  category_id: string;
};
const emptyForm: Form = { name: "", description: "", price: "", payment_link: "", images: [], category_id: "" };

function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registering, setRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const queryClient = useQueryClient();
  const verify = useServerFn(verifyAdmin);
  useEffect(() => {
    sessionStorage.removeItem("appto-admin-pw");
    setHydrated(true);
  }, []);
  const access = useQuery({
    queryKey: ["admin-access"], enabled: hydrated, retry: false,
    queryFn: async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return false;
      const result = await verify();
      return result.ok;
    },
  });

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (registering) {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success("Confira seu e-mail para confirmar a conta. Depois, entre no painel.");
          setRegistering(false);
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const result = await access.refetch();
      if (!result.data) toast.error("Esta conta não tem permissão administrativa. Use o e-mail autorizado e confirme sua conta.");
      setPassword("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("Email not confirmed")) {
        toast.error("Confirme o e-mail da loja primeiro. Você pode reenviar a confirmação abaixo.");
      } else if (message.includes("Invalid login credentials")) {
        toast.error("E-mail ou senha da Appto incorretos. Não use a senha do Gmail.");
      } else {
        toast.error(registering ? "Não foi possível criar a conta. Use uma senha forte e confira o e-mail." : "Não foi possível entrar. Confira os dados e tente novamente.");
      }
    } finally { setLoading(false); }
  }

  async function resendConfirmation() {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      if (error) throw error;
      toast.success("Confirmação reenviada. Abra o link mais recente recebido no e-mail da loja.");
    } catch {
      toast.error("Não foi possível reenviar agora. Confira o e-mail e tente novamente.");
    } finally {
      setResending(false);
    }
  }

  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    queryClient.setQueryData(["admin-access"], false);
    setPassword("");
  }

  if (!hydrated || access.isFetching) {
    return <p role="status" className="px-4 py-16 text-center text-muted-foreground">Verificando acesso...</p>;
  }
  if (!access.data) {
    return (
      <div className="mx-auto flex max-w-sm flex-col px-4 py-16">
        <form onSubmit={login} className="card-surface rounded-2xl border bg-card p-6 shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><Lock className="h-5 w-5" /></div>
          <h1 className="text-center font-display text-xl font-bold">Painel de admin</h1>
          <p className="mb-5 text-center text-sm text-muted-foreground">Entre com o e-mail autorizado da loja e sua senha exclusiva da Appto.</p>
          <div className="grid gap-2">
            <Label htmlFor="admin-email">E-mail do administrador</Label>
            <Input id="admin-email" type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Label htmlFor="admin-password">Senha da Appto</Label>
            <Input id="admin-password" type="password" autoComplete={registering ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={registering ? 12 : 1} required />
            <p className="text-xs leading-relaxed text-muted-foreground">Por segurança, nunca use a senha do seu Gmail. A senha da Appto é independente.</p>
          </div>
          <Button type="submit" className="mt-4 w-full" disabled={loading}>{loading ? "Aguarde..." : registering ? "Criar conta administrativa" : "Entrar no painel"}</Button>
          {!registering && <Button type="button" variant="ghost" className="mt-2 w-full" onClick={resendConfirmation} disabled={resending || !email.trim()}>{resending ? "Reenviando..." : "Reenviar confirmação do e-mail"}</Button>}
          <Button type="button" variant="ghost" className="mt-2 w-full" onClick={() => setRegistering(!registering)} disabled={loading}>{registering ? "Já tenho conta" : "Primeiro acesso: criar minha conta"}</Button>
          {access.error && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível verificar o acesso. Entre novamente.</p>}
        </form>
      </div>
    );
  }
  return <Dashboard onLogout={logout} />;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<Form>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});
  const [newCat, setNewCat] = useState("");
  const [tab, setTab] = useState("produtos");

  const upload = useServerFn(uploadProductImage);
  const save = useServerFn(saveProduct);
  const del = useServerFn(deleteProduct);
  const saveCat = useServerFn(saveCategory);
  const delCat = useServerFn(deleteCategory);

  async function reload() {
    try {
      const [c, p] = await Promise.all([fetchCategories(), fetchProducts()]);
      setCategories(c);
      setProducts(p);
    } catch {
      toast.error("Erro ao carregar dados");
    }
  }
  useEffect(() => {
    reload();
  }, []);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const paths: string[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: máximo 5MB`);
          continue;
        }
        const base64 = await toBase64(file);
        const { path, previewUrl } = await upload({
          data: { fileName: file.name, contentType: file.type, base64 },
        });
        paths.push(path);
        setImagePreviews((previous) => ({ ...previous, [path]: previewUrl }));
      }
      setForm((f) => ({ ...f, images: [...f.images, ...paths] }));
    } catch (e) {
      toast.error("Erro ao enviar foto: " + (e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(form.price.replace(/\./g, "").replace(",", "."));
    if (!form.name.trim()) { toast.error("Informe o nome"); return; }
    if (!Number.isFinite(price) || price <= 0) { toast.error("Preço inválido"); return; }
    if (!form.images.length) { toast.error("Adicione ao menos uma foto"); return; }
    setSaving(true);
    try {
      await save({
        data: {
          ...(form.id ? { id: form.id } : {}),
          name: form.name.trim(),
          description: form.description.trim(),
          price,
          payment_link: form.payment_link.trim(),
          images: form.images,
          category_id: form.category_id || null,
          is_digital: tab === "infoprodutos",
        },
      });
      toast.success(form.id ? "Produto atualizado" : "Produto adicionado");
      setForm(emptyForm);
      reload();
    } catch (e) {
      toast.error("Erro ao salvar: " + (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(id: string) {
    try {
      await del({ data: { id } });
      toast.success("Produto removido");
      if (form.id === id) setForm(emptyForm);
      reload();
    } catch (e) {
      toast.error("Erro ao remover: " + (e as Error).message);
    }
  }

  function edit(p: Product) {
    setForm({
      id: p.id,
      name: p.name,
      description: p.description,
      price: String(p.price).replace(".", ","),
      payment_link: p.payment_link,
      images: p.images,
      category_id: p.category_id ?? "",
    });
    setTab(isDigitalProduct(p) ? "infoprodutos" : "produtos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await saveCat({ data: { name: newCat.trim() } });
      setNewCat("");
      toast.success("Categoria criada");
      reload();
    } catch (e) {
      toast.error("Erro: " + (e as Error).message);
    }
  }

  async function removeCategory(id: string) {
    try {
      await delCat({ data: { id } });
      toast.success("Categoria removida");
      reload();
    } catch (e) {
      toast.error("Erro: " + (e as Error).message);
    }
  }

  const digitalTab = tab === "infoprodutos";
  const listedProducts = productsOfType(products, digitalTab);
  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "Sem categoria";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Painel de admin</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} produtos · {categories.length} categorias
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="mr-1 h-4 w-4" /> Sair
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(next) => { if (next !== tab) setForm(emptyForm); setTab(next); }}>
        <TabsList className="mb-6 flex h-auto flex-wrap">
          <TabsTrigger value="produtos">Produtos físicos</TabsTrigger>
          <TabsTrigger value="infoprodutos">Infoprodutos</TabsTrigger>
          <TabsTrigger value="siriuspay">SiriusPay</TabsTrigger>
          <TabsTrigger value="categorias">Categorias</TabsTrigger>
          <TabsTrigger value="contato">WhatsApp</TabsTrigger>
        </TabsList>

        {(tab === "produtos" || digitalTab) && <TabsContent value={tab} className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <form onSubmit={submit} className="h-fit rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="mb-4 font-display text-lg font-semibold">
              {form.id ? (digitalTab ? "Editar infoproduto" : "Editar produto") : (digitalTab ? "Adicionar infoproduto" : "Adicionar produto")}
            </h2>
            {digitalTab && <p className="mb-4 text-sm text-muted-foreground">Pagamento direto pelo link. Sem cobrança de frete e sem pedir endereço ou CPF na loja.</p>}
            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <Label>Fotos</Label>
                <div className="grid grid-cols-4 gap-2">
                  {form.images.map((img, i) => (
                    <div key={img} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                      <img src={imagePreviews[img] ?? imageUrl(img)} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                        className="absolute right-1 top-1 rounded-full bg-destructive p-0.5 text-destructive-foreground"
                        aria-label="Remover foto"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed text-xs text-muted-foreground hover:border-primary hover:text-primary">
                    <Upload className="mb-1 h-4 w-4" />
                    {uploading ? "Enviando..." : "Adicionar"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        onFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-name">Nome</Label>
                <Input id="p-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={150} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-price">Preço (R$)</Label>
                <Input id="p-price" inputMode="decimal" placeholder="99,90" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-cat">Categoria</Label>
                <select
                  id="p-cat"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">Sem categoria</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-link">{digitalTab ? "Link de pagamento do infoproduto" : "Link de pagamento (PinPay)"}</Label>
                <Input id="p-link" required={digitalTab} type="url" placeholder="https://..." value={form.payment_link} onChange={(e) => setForm({ ...form, payment_link: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="p-desc">Descrição</Label>
                <Textarea id="p-desc" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={3000} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={saving || uploading}>
                  {saving ? "Salvando..." : form.id ? "Salvar alterações" : digitalTab ? "Adicionar infoproduto" : "Adicionar produto"}
                </Button>
                {form.id && (
                  <Button type="button" variant="outline" onClick={() => setForm(emptyForm)}>Cancelar</Button>
                )}
              </div>
            </div>
          </form>

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="mb-4 font-display text-lg font-semibold">{digitalTab ? "Infoprodutos cadastrados" : "Produtos físicos cadastrados"}</h2>
            {listedProducts.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">Nenhum produto ainda.</p>
            ) : (
              <ul className="divide-y">
                {listedProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-3">
                    <img src={imageUrl(p.images[0] ?? "")} alt="" className="h-14 w-14 shrink-0 rounded-lg border bg-muted object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(Number(p.price))} · {catName(p.category_id)}
                      </p>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => edit(p)} aria-label="Editar">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDelete label={p.name} onConfirm={() => removeProduct(p.id)} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>}

        <TabsContent value="siriuspay" className="max-w-2xl">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-display text-lg font-semibold">Produtos com checkout SiriusPay</h2>
            <p className="mt-2 text-sm text-muted-foreground">Nova opção para receber por Pix e cartão dentro da Appto, mantendo o envio dos dados de entrega para o Gmail.</p>
            <div role="status" className="mt-4 rounded-lg border bg-muted/50 p-4 text-sm">
              <p className="font-medium">Aguardando conexão SiriusPay</p>
              <p className="mt-1 text-muted-foreground">A SiriusPay recusou a chave pública na verificação. Conecte credenciais de vendas válidas pelo formulário seguro do Lovable para ativar esta opção.</p>
            </div>
            <Button className="mt-4" disabled>Adicionar produto SiriusPay (indisponível)</Button>
            <p className="mt-3 text-xs text-muted-foreground">O cadastro de produtos com link PinPay continua disponível na aba Produtos. Nenhuma cobrança SiriusPay será criada enquanto a conexão e a confirmação de pagamentos não estiverem prontas.</p>
          </div>
        </TabsContent>

        <TabsContent value="contato"><AdminContact /></TabsContent>

        <TabsContent value="categorias" className="max-w-xl">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <form onSubmit={addCategory} className="mb-4 flex gap-2">
              <Input placeholder="Nova categoria" value={newCat} onChange={(e) => setNewCat(e.target.value)} maxLength={60} />
              <Button type="submit"><Plus className="mr-1 h-4 w-4" /> Criar</Button>
            </form>
            <ul className="divide-y">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5">
                  <span>
                    {c.name}{" "}
                    <span className="text-xs text-muted-foreground">
                      ({products.filter((p) => p.category_id === c.id).length} produtos)
                    </span>
                  </span>
                  <ConfirmDelete label={c.name} onConfirm={() => removeCategory(c.id)} />
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ConfirmDelete({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label="Remover">
          <Trash2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remover "{label}"?</AlertDialogTitle>
          <AlertDialogDescription>Essa ação não pode ser desfeita.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Remover</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
