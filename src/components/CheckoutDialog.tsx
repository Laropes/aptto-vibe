import { isDigitalProduct } from "@/lib/product-purchase";
import emailjs from "@emailjs/browser";
import { CheckCircle2, Loader2, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AddressFields } from "@/components/AddressFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { formatAddress, formatPrice, loadAddress, saveAddress, SHIPPING_FEE, type Address, type Product } from "@/lib/shop";
import { deliveryEmailFields, deliveryError, isValidCpf } from "@/lib/delivery";

const EMAILJS = {
  serviceId: "service_lu44ttf",
  templateId: "template_g8jkjtk",
  publicKey: "Ef3SlPCrEdynZWobo",
};

const empty: Address = {
  nome: "",
  telefone: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
};

export function CheckoutDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [address, setAddress] = useState<Address>(empty);
  const [editing, setEditing] = useState(true);
  const [remember, setRemember] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || isDigitalProduct(product)) return;
    const stored = loadAddress();
    if (stored) {
      setAddress(stored);
      setEditing(!isValidCpf(stored.cpf ?? ""));
    } else {
      setAddress(empty);
      setEditing(true);
    }
  }, [open, product.is_digital]);

  async function confirm(e?: React.FormEvent) {
    e?.preventDefault();
    if (isDigitalProduct(product)) return;
    const validationError = deliveryError(address);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSending(true);
    const enderecoCompleto = formatAddress(address);
    try {
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          ...deliveryEmailFields(address, enderecoCompleto),
          produto: product.name,
          preco: formatPrice(product.price + SHIPPING_FEE),
          frete: formatPrice(SHIPPING_FEE),
          total: formatPrice(product.price + SHIPPING_FEE),
        },
        { publicKey: EMAILJS.publicKey },
      );

      const { error: orderError } = await supabase.from("orders").insert({
        customer_name: address.nome,
        phone: address.telefone,
        address: enderecoCompleto,
        cep: address.cep,
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
      });
      if (orderError) {
        toast.error("Dados enviados por e-mail, mas não foi possível registrar o pedido. Fale com a loja antes de pagar.");
        return;
      }

      if (remember) saveAddress(address);

      toast.success("Endereço confirmado! Abrindo o pagamento...");
      onOpenChange(false);

      if (product.payment_link) {
        window.open(product.payment_link, "_blank", "noopener,noreferrer");
      } else {
        toast.error("Este produto ainda não tem link de pagamento. Fale com a loja.");
      }
    } catch (error) {
      toast.error("Não conseguimos enviar seus dados. Tente novamente.");
    } finally {
      setSending(false);
    }
  }

  if (isDigitalProduct(product)) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Dados de entrega</DialogTitle>
          <DialogDescription>
            Confirme para onde enviamos <strong>{product.name}</strong>.
          </DialogDescription>
        </DialogHeader>

        {editing ? (
          <form onSubmit={confirm} className="grid gap-4">
            <AddressFields value={address} onChange={setAddress} collectCpf />
            <div className="card-surface rounded-lg border p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Produto</span>
                <span>{formatPrice(product.price)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Frete fixo</span>
                <span>{formatPrice(SHIPPING_FEE)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t pt-2 font-display text-base font-bold">
                <span>Total</span>
                <span className="text-price">{formatPrice(product.price + SHIPPING_FEE)}</span>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4 accent-[var(--brand)]"
              />
              Salvar meu endereço para as próximas compras
            </label>
            <Button type="submit" size="lg" disabled={sending}>
              {sending ? <Loader2 className="size-4 animate-spin" /> : null}
              Confirmar e ir para o pagamento
            </Button>
          </form>
        ) : (
          <div className="grid gap-4">
            <div className="rounded-lg border bg-muted/50 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-foreground">
                <CheckCircle2 className="size-4 text-brand" /> Entregar neste endereço
              </p>
              <p className="mt-2">{address.nome}</p>
              <p className="text-muted-foreground">{formatAddress(address)}</p>
              <p className="text-muted-foreground">
                CEP {address.cep} · CPF {address.cpf} · {address.telefone}
              </p>
            </div>
            <div className="card-surface rounded-lg border p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{product.name}</span>
                <span>{formatPrice(product.price)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">Frete fixo</span>
                <span>{formatPrice(SHIPPING_FEE)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t pt-2 font-display text-base font-bold">
                <span>Total</span>
                <span className="text-price">{formatPrice(product.price + SHIPPING_FEE)}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button onClick={() => confirm()} size="lg" className="flex-1" disabled={sending}>
                {sending ? <Loader2 className="size-4 animate-spin" /> : null}
                Confirmar e pagar
              </Button>
              <Button variant="outline" size="lg" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> Mudar endereço
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
