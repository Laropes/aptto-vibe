# Appto — loja com hospedagem Netlify

A loja usa React + TanStack Start, Vite 8, Nitro e Bun. O site pode ser hospedado na Netlify; os dados e o armazenamento continuam na Lovable Cloud. Não existe migração para outro banco.

## Publicar pela Netlify

1. Conecte o repositório GitHub na Netlify.
2. Adicione somente as duas variáveis públicas abaixo, com acesso às compilações.
3. Publique. O arquivo `netlify.toml` define o comando e o diretório; não crie pastas ou redirecionamentos SPA manualmente.
4. Abra `/admin`, use **Primeiro acesso: criar minha conta**, confirme seu e-mail e entre. Somente a conta confirmada `gerebokslaropes@gmail.com` recebe a permissão administrativa. Escolha uma senha forte exclusiva da Appto, nunca a senha do Gmail; a senha compartilhada antiga foi desativada.

| Variável | Valor / origem | Uso |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Copiar o valor de mesmo nome no `.env` do projeto | Navegador, compilação e Functions |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Copiar o valor de mesmo nome no `.env` do projeto | Chave pública, navegador e Functions |

A compilação da Netlify copia esses dois valores públicos para o servidor gerado. Isso é necessário porque variáveis declaradas no `netlify.toml` não ficam disponíveis dentro das Functions. Nenhuma chave privada é necessária para o catálogo, painel, fotos, pedidos ou WhatsApp. **Não adicione `SUPABASE_SERVICE_ROLE_KEY` nem `LOVABLE_API_KEY` à Netlify para estas funcionalidades.** Não use chave privada em variáveis `VITE_*`. Valores de segredos não devem ser enviados ao chat ou GitHub.

### Configuração final

- Comando: `bun run build:netlify`.
- Publicação: `dist`.
- Node.js: 22. Bun: 1.4.5.
- Nitro: preset oficial `netlify`, versão fixada no projeto.
- SSR: `.netlify/functions-internal/server/server.mjs` e `main.mjs`, gerados automaticamente.
- O arquivo gerado exporta uma função com `path: "/*"` e `preferStatic: true`.
- Não configurar `dist/client`, `/* /index.html 200` ou outra pasta de funções por conta própria.
- Endereço gratuito: o nome `.netlify.app` fornecido pela Netlify no primeiro deploy.

`vite.netlify.config.ts` é independente do pacote de configuração da Lovable. `vite.config.ts` permanece para a prévia do editor; a publicação externa não o utiliza.

## Imagens

As referências `.asset.json` originais de logo e dois banners continuam intactas. A compilação baixa os bytes originais do serviço de arquivos da Lovable usando o endereço estável do projeto e os inclui em `dist` nos mesmos caminhos `/__l5e/assets-v1/...`. Há validação de tipo e tamanho: se uma imagem original estiver indisponível, a compilação falha em vez de publicar imagens quebradas. Portanto, o acesso ao serviço original de arquivos ainda é necessário **durante a compilação**, mas o navegador carrega logo e banners da própria Netlify após o deploy.

As fotos dos produtos permanecem no bucket privado `product-images`, na Lovable Cloud. A rota `/api/public/img/*` continua existindo na função da Netlify e lê apenas arquivos vinculados aos produtos públicos, usando a chave pública e as permissões do banco. Fotos novas funcionam sem republicar. Para a prévia de uma foto recém-enviada e ainda não vinculada a produto, o painel utiliza um endereço assinado por uma hora.

A compilação também verifica o catálogo público e inclui uma cópia das fotos atuais em `dist/api/public/img/...`. Nenhum pedido ou dado de cliente é incluído no pacote publicado.

## Funcionalidades e acesso

- Catálogo público, pesquisa, categorias, produto e páginas legais mantidos.
- Compra direta por produto, **sem carrinho**: esta é a regra existente da loja.
- Checkout com endereço completo, CEP, CPF e frete fixo de R$17,90 mantido.
- EmailJS continua com os identificadores públicos configurados; não é necessário segredo na Netlify.
- Painel com adicionar, editar e remover produtos; categorias e upload de fotos mantidos.
- Aba WhatsApp: salvar número brasileiro com DDD ou remover; o botão flutuante público aparece somente quando existe número.
- Mudanças no WhatsApp chegam aos visitantes na próxima consulta (até cerca de 30 segundos nas abas abertas) ou ao recarregar.
- SiriusPay continua pendente de credenciais válidas. A hospedagem externa não ativa uma integração que já estava desativada.

## Ajustes de serviços após conhecer o domínio

- Em More → Users → Settings → Advanced → Redirect URLs, adicione `https://apptos-loja-online.netlify.app/**`. O painel usa o endereço atual ao criar a conta e reenviar a confirmação, mas o serviço de contas só retorna à Netlify depois dessa liberação.
- O Google Safe Browsing sinalizou páginas do domínio como possível phishing. A tela do painel deixa claro que a senha é exclusiva da Appto e não do Gmail. Depois do deploy corrigido, solicite uma revisão em Google Search Console → Security & Manual Actions → Security Issues → Request Review; somente o Google pode remover essa reputação do domínio.
- Se sua conta EmailJS usa uma lista de domínios permitidos, inclua o novo domínio `.netlify.app`. Sem acesso a essa conta, esta configuração não pode ser verificada daqui.
- Confirme recebimento real do pedido no Gmail. Os testes não enviam pedidos fictícios nem fazem cobranças reais.

## Desenvolvimento e testes

```sh
bun install --frozen-lockfile
bun run dev
bun test src/lib/*.test.js
bun run build:netlify
```

A compilação Netlify é feita em uma cópia temporária durante a verificação, para não afetar a prévia do editor. Não exponha credenciais nos logs. A aprovação do build não substitui a verificação de primeiro acesso, e-mail e deploy real.

## Segurança

As ações administrativas validam sessão e papel no servidor, além das permissões da Lovable Cloud. Não há senha fixa nem acesso administrativo por armazenamento do navegador. Os pedidos permanecem privados; visitantes podem registrar seus próprios pedidos, sem consultar registros existentes. A documentação antiga continha uma credencial privada EmailJS; ela foi removida do conteúdo atual, mas deve ser revogada no EmailJS porque versões anteriores do Git podem preservá-la.
