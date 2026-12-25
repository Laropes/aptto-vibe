import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { fetchStoreContact, whatsappLink } from "@/lib/store-contact";

export function WhatsAppContact() {
  const { data: number } = useQuery({ queryKey: ["store-contact"], queryFn: fetchStoreContact, refetchInterval: 30000 });
  const link = whatsappLink(number ?? null);
  if (!link) return null;
  return (
    <a href={link} target="_blank" rel="noopener noreferrer" aria-label="Tirar dúvidas no WhatsApp"
      className="fixed bottom-24 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-float transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <MessageCircle className="size-7" aria-hidden="true" />
    </a>
  );
}
