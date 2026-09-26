import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/trocas-e-devolucoes")({
  head: () => legalHead("Trocas e Devoluções", "Política de trocas e devoluções da Appto, conforme o Código de Defesa do Consumidor."),
  component: () => (
    <LegalPage
      title="Política de Trocas e Devoluções"
      sections={[
        { h: "1. Direito de arrependimento", p: "Conforme o art. 49 do Código de Defesa do Consumidor, você pode desistir da compra em até 7 dias corridos após o recebimento, com reembolso integral." },
        { h: "2. Produtos com defeito", p: "Produtos com defeito podem ser trocados em até 30 dias (não duráveis) ou 90 dias (duráveis), conforme o art. 26 do CDC." },
        { h: "3. Condições", p: "O produto deve ser devolvido com a embalagem original, acessórios e sem sinais de mau uso." },
        { h: "4. Como solicitar", p: "Envie um e-mail ao suporte com o nome do cliente, produto e motivo. Responderemos com as instruções de envio." },
        { h: "5. Reembolso", p: "O reembolso é feito pelo mesmo meio de pagamento em até 10 dias úteis após recebermos o produto." },
      ]}
    />
  ),
});
