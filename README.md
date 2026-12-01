# Débora & Diogo — plataforma de casamento

Site público dos convidados + painel administrativo privado (**D&D Studio**, em `/admin`), em Next.js 15 (App Router, TypeScript), Tailwind CSS, Framer Motion e Supabase (PostgreSQL, Auth, Storage, RLS).

> Os dados iniciais são **demonstrativos**. Itens fictícios estão marcados com `[EXEMPLO]`. As fotos de `public/demo/` são recortes da arte de referência do casal. Troque tudo pelo painel.

---

## O que existe

**Site público**
- Abertura em tela cheia com parallax, monograma D&D, nomes, data, frase, contagem regressiva, botões de RSVP e de presentes, e música opcional (só toca quando o visitante clica).
- Nossa história (linha do tempo), cerimônia e recepção (horários, fotos, mapa, Google Maps/Waze, estacionamento, avisos), padrinhos (paleta + casais), dress code, presentes, RSVP, galeria com tela cheia, mural de recados e FAQ.
- A ordem, a visibilidade e os textos de cada seção vêm do painel.
- **Manual dos padrinhos** em `/padrinhos/<slug>`: cor exclusiva com HEX e amostra, gravata correspondente, referências de vestido, terno, camisa, sapatos e acessórios, chegada, cronograma, ensaio e recomendações. Tem botão **Salvar em PDF** (impressão do navegador) e **Compartilhar** (Web Share ou WhatsApp). Cada manual pode ser **público** ou acessível **somente por link com token** (`?t=`).
- **Loja de presentes**: busca, categorias, faixas de preço, ordenação, carrinho, contribuição livre, checkout com mensagem e opção de anonimato, página do pedido com agradecimento e pagamento.
- **Pix**: BR Code EMV gerado no servidor com a chave dos noivos, o valor e o número do pedido. Tem QR Code, copia e cola e botão de copiar. O botão “Já realizei o pagamento” **só registra um aviso**; ele **nunca** confirma o pagamento.
- **Cartão (InfinitePay)**: redireciona para os links oficiais de pagamento cadastrados no painel (veja a seção InfinitePay abaixo).
- **RSVP**: busca por nome (sem acentos) ou código, link individual `/rsvp/<token>`, acompanhantes e crianças só dentro do que foi autorizado, restrições alimentares, observações, prazo para alterar a resposta e mensagens de confirmação e de ausência.
- Página de privacidade (LGPD), SEO, Open Graph para WhatsApp, `robots.txt`, `sitemap.xml` e modo manutenção.

**Painel `/admin`**
- **Dashboard**: dias restantes, convidados, presenças, ausências, pendentes, adultos e crianças, valor recebido, pendências, presentes, recados, gráfico financeiro semanal, barra de RSVP e atividades recentes.
- **Site & aparência**: nomes, monograma, logo, capas, data, frases, cores, fontes, local, dress code, RSVP, textos de presentes, contato, música e seções (ordem, visibilidade, menu e textos). O **rascunho é salvo sozinho**, há **pré-visualização ao vivo** em iframe e um botão **Publicar** (e Descartar).
- **Nossa história, Cerimônia & recepção, Galeria (upload múltiplo, álbuns, legendas, ordem), Recados (moderação), FAQ**: CRUD completo com ordem por arrastar.
- **Padrinhos**: paleta (cores, HEX e referências), casais e um editor do manual com pré-visualização ao vivo. Gera link e token, envia pelo WhatsApp e exporta todos os manuais em PDF.
- **Convidados & RSVP**: convites e grupos familiares, pessoas autorizadas, filtros, presença manual, importação de **.xlsx ou .csv** (com modelo), exportação em CSV e links individuais.
- **Presentes**: preço, foto, categoria, estoque (ou ilimitado), destaque, visibilidade, disponibilidade, link InfinitePay e ordem.
- **Financeiro**: número do pedido, convidado, presentes, valor bruto, taxas, valor líquido, forma de pagamento, data, status, mensagem e transação. Tem filtros por período, valor, status e forma, **confirmação manual**, cancelamento e exportação CSV.
- **Biblioteca de mídia**: upload com compressão automática (WebP, até 2400px), substituição mantendo a URL e exclusão que avisa quando o arquivo está em uso.
- **Configurações**: Pix e cartão, SEO e domínio, privacidade, modo manutenção, administradores (proprietário ou editor), troca de senha e backup em JSON.

---

## 1. Instalação local

Requisitos: Node.js 20+ e uma conta gratuita no [Supabase](https://supabase.com).

```bash
npm install
```

```bash
cp .env.example .env.local
```

Preencha o `.env.local`:

| Variável | Onde obter |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase › Project Settings › API › Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | mesma página, chave `anon` (pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | mesma página, chave `service_role` (**secreta**, usada só no servidor) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` no local; no ar, o domínio final |
| `APP_SECRET` | `openssl rand -hex 32` |
| `INFINITEPAY_WEBHOOK_SECRET` | `openssl rand -hex 24` |

## 2. Banco de dados

No Supabase, abra **SQL Editor** e execute, nesta ordem:

1. `supabase/migrations/0001_schema.sql`: tabelas, índices, funções transacionais, **Row Level Security**, privilégios por coluna e o bucket `media` do Storage com suas políticas.
2. `supabase/seed.sql`: dados demonstrativos e a primeira publicação do site.

Se usar o Supabase CLI: `supabase db push` e depois rode o seed.

O que o banco garante:
- **Preços** são calculados só no banco (`place_order`). O navegador envia apenas IDs e quantidades.
- O **estoque** considera os itens vendidos e as reservas de pedidos pendentes (janela configurável).
- Só um administrador muda o status de pagamento (`set_order_status`), e o estoque vendido acompanha a mudança.
- O público não lê rascunhos, tokens de manuais, convidados, pedidos, pagamentos nem hashes de IP.

## 3. Autenticação e primeiro administrador

```bash
npm run create-admin -- voce@email.com "UmaSenhaForte123" "Débora"
```

Depois acesse `http://localhost:3000/admin/login`. Os outros administradores são adicionados em **Configurações › Administradores**, com senha inicial ou convite por e-mail.

No Supabase › Authentication › URL Configuration, configure:
- **Site URL**: o domínio do site.
- **Redirect URLs**: `https://SEU-DOMINIO/auth/callback`, usado na recuperação de senha.
- Recomendado: desative o cadastro público (*Allow new users to sign up*). O acesso ao painel exige estar na tabela `admins`, mas manter o cadastro fechado reduz ruído.

## 4. Pagamentos

### Pix
Em **Configurações › Pix**, informe a chave, o tipo, o nome e a cidade do recebedor. O QR Code segue o padrão EMV do Banco Central, com o valor e o número do pedido como identificador. Sem integração bancária, a confirmação é **manual**: no **Financeiro**, abra o pedido, confira o extrato e clique em **Confirmar pagamento**. Você pode informar o E2E/NSU e as taxas.

### Cartão — InfinitePay
**Como está hoje (funciona agora):** para cada presente, gere no app ou portal da InfinitePay um **link de pagamento oficial** com o valor do presente e cole em **Presentes › Link de pagamento InfinitePay**. Para contribuição livre e para presentes sem link, cadastre um **link genérico** em Configurações. O parcelamento em até 12x e o repasse de juros ao comprador são definidos **no próprio link**, e o convidado vê o valor final no checkout oficial antes de pagar. A vitrine nunca mostra juros. Nenhum dado de cartão passa pelo site. A confirmação é manual no Financeiro.

**Webhook:** cadastre `https://SEU-DOMINIO/api/webhooks/infinitepay?secret=<INFINITEPAY_WEBHOOK_SECRET>`. Cada notificação é **registrada** em `payments`, vinculada ao pedido quando o código `DD####` aparece no payload, e mostrada no Financeiro para conferência.

**Confirmação automática:** de propósito, ainda **não** está ativada. A documentação oficial da InfinitePay não pôde ser consultada durante o desenvolvimento, e foi pedido para não inventar endpoints. Para ativar, leia na documentação oficial o formato do “checkout integrado” e do webhook (campos do pedido, valor, NSU, verificação de pagamento) e implemente em `src/app/api/webhooks/infinitepay/route.ts`. Nesse arquivo, chame `set_order_status(order, 'paid', nsu, taxa)` **somente** depois de verificar o pagamento no servidor. O ponto de criação de checkout por pedido fica em `src/app/api/orders/route.ts`, no ramo `card`.

## 5. Publicação na Vercel

1. Envie o repositório ao GitHub e importe o projeto na Vercel (framework Next.js, detectado sozinho).
2. Cadastre as mesmas variáveis do `.env.local` em *Settings › Environment Variables*, com `NEXT_PUBLIC_SITE_URL` igual ao domínio final.
3. Em *Settings › Domains*, adicione o domínio e configure o DNS como a Vercel indicar.
4. No painel, em **Configurações › SEO, domínio**, informe o mesmo domínio. Ele é usado nos links enviados por WhatsApp.
5. Atualize a Site URL e as Redirect URLs no Supabase Auth.

Qualquer hospedagem compatível com Next.js 15 (Node 20) também funciona: `npm run build` e `npm start`.

## 6. Segurança e LGPD

- Credenciais ficam só em variáveis de ambiente. A `service_role` é usada apenas em código servidor (`server-only`).
- Rotas `/admin` são protegidas pelo middleware e por `requireAdmin()`. As ações do painel passam pela RLS com a sessão do administrador e são validadas com Zod.
- As APIs públicas (pedidos, RSVP, recados) usam validação Zod, **rate limiting** no Postgres por hash de IP com `APP_SECRET`, honeypot, tempo mínimo de preenchimento e bloqueio de links nos recados.
- Tokens de convite, pedido e manual são aleatórios e comparados em tempo constante.
- Os formulários pedem consentimento, a política de privacidade é editável e o backup permite atender pedidos de acesso. Exclua dados de convidados após o evento pelo painel.
- Cabeçalhos de segurança, `noindex` no painel e opção de não indexar o site.

## 7. Estrutura

```
supabase/migrations/0001_schema.sql   schema, funções, RLS, storage
supabase/seed.sql                     dados de exemplo
src/app/(site)/                       páginas públicas
src/app/admin/                        login e painel (D&D Studio)
src/app/api/                          pedidos, RSVP, recados, webhook, preview, backup
src/components/site/                  componentes do site
src/components/admin/                 UI, gerenciadores, upload e mídia
src/lib/                              dados, auth, Pix, segurança, server actions
```

Comandos úteis: `npm run dev`, `npm run build`, `npm run typecheck`.
