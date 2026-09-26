import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/termos-de-servico")({
  head: () => legalHead("Termos de Serviço", "Condições de uso da loja Appto e regras para compras realizadas no site."),
  component: () => (
    <LegalPage
      title="Termos de Serviço"
      sections={[
        { h: "1. Aceitação", p: "Ao utilizar a Appto, você concorda com estes termos e com a legislação brasileira aplicável, incluindo o Código de Defesa do Consumidor." },
        { h: "2. Produtos e preços", p: "Preços e disponibilidade podem mudar sem aviso prévio. Fazemos o possível para que as informações e imagens sejam fiéis ao produto." },
        { h: "3. Pedidos", p: "O pedido é confirmado após a aprovação do pagamento. Os dados de entrega informados são de responsabilidade do cliente." },
        { h: "4. Entrega", p: "Os prazos de entrega são informados no contato após a compra e podem variar conforme a região." },
        { h: "5. Contato", p: "Dúvidas podem ser enviadas ao nosso e-mail de suporte, informado no rodapé do site." },
      ]}
    />
  ),
});
