import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchStoreContact } from "@/lib/store-contact";
import { saveStoreContact } from "@/lib/store-contact.functions";

export function AdminContact() {
  const queryClient = useQueryClient();
  const { data: saved, isLoading, error } = useQuery({ queryKey: ["store-contact"], queryFn: fetchStoreContact });
  const [number, setNumber] = useState("");
  useEffect(() => { if (saved !== undefined) setNumber(saved ?? ""); }, [saved]);
  const save = useServerFn(saveStoreContact);
  const mutation = useMutation({
    mutationFn: (value: string) => save({ data: { number: value } }),
    onSuccess: ({ number: value }) => {
      queryClient.setQueryData(["store-contact"], value);
      setNumber(value ?? "");
      toast.success(value ? "WhatsApp salvo! O botão aparece para os visitantes." : "Número removido. O botão de WhatsApp foi ocultado.");
    },
    onError: () => toast.error("Não foi possível salvar. Confira o número e tente novamente."),
  });
  return (
    <form onSubmit={(event) => { event.preventDefault(); mutation.mutate(number); }} className="max-w-xl rounded-2xl border bg-card p-5 shadow-sm">
      <h2 className="font-display text-lg font-semibold">Contato por WhatsApp</h2>
      <p className="mt-2 text-sm text-muted-foreground">Salve seu número para exibir o botão de conversa no canto da loja. Ao remover, ele deixa de aparecer.</p>
      <div className="mt-4 grid gap-2">
        <Label htmlFor="store-whatsapp">Número de WhatsApp com DDD</Label>
        <Input id="store-whatsapp" type="tel" placeholder="(11) 91234-5678" maxLength={30} value={number} onChange={(event) => setNumber(event.target.value)} disabled={isLoading || mutation.isPending} />
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">Não foi possível carregar o contato. Atualize a página.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="submit" disabled={isLoading || !!error || mutation.isPending || !number.trim()}>{mutation.isPending ? "Salvando..." : "Salvar WhatsApp"}</Button>
        <Button type="button" variant="outline" disabled={isLoading || !!error || mutation.isPending || !saved} onClick={() => mutation.mutate("")}>Remover número</Button>
      </div>
    </form>
  );
}
