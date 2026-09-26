import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => legalHead("Política de Privacidade", "Como a Appto coleta, usa e protege seus dados pessoais, conforme a LGPD."),
  component: () => (
    <LegalPage
      title="Política de Privacidade"
      sections={[
        { h: "1. Dados coletados", p: "Coletamos nome, telefone/WhatsApp, endereço e CEP informados por você no momento da compra, exclusivamente para processar e entregar seu pedido." },
        { h: "2. Uso dos dados", p: "Seus dados são usados apenas para contato sobre o pedido e entrega. Não vendemos nem compartilhamos seus dados com terceiros, exceto quando necessário para a entrega ou pagamento." },
        { h: "3. Pagamentos", p: "Os pagamentos são processados por gateway parceiro. A Appto não armazena dados de cartão." },
        { h: "4. Seus direitos (LGPD)", p: "Conforme a Lei nº 13.709/2018, você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo nosso e-mail de suporte." },
        { h: "5. Armazenamento local", p: "O endereço salvo para próximas compras fica apenas no seu aparelho e pode ser apagado na página Meu endereço." },
      ]}
    />
  ),
});
