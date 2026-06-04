# Zela Diadema - Chatbot de Zeladoria Urbana

Plataforma web para registro e acompanhamento de chamados de zeladoria urbana. O cidadão informa um problema pelo chatbot, recebe um protocolo e a equipe administrativa acompanha os chamados em um painel com filtros, detalhes, imagens, localização, gráficos e alteração de status.

## Funcionalidades

- Landing page com apresentação da plataforma e acesso ao chatbot
- Chatbot guiado para abertura de chamados
- Coleta de nome, telefone, e-mail opcional, descrição, localização e imagem
- Histórico da conversa durante o atendimento
- Classificação automática do problema por Groq, com fallback por palavras-chave
- Geração de protocolo
- Persistência de usuários, chamados e imagens no Supabase
- Painel administrativo com sessão via cookie HTTP-only
- Visualização de chamados, imagens, localização e dados do solicitante
- Alteração de status: aberto, em andamento e resolvido
- Dashboard com estatísticas por status, categoria e últimos 7 dias
- Painel do morador para acompanhamento dos próprios chamados
- Notificação real por WhatsApp usando Twilio Sandbox
- Layout responsivo

## Tecnologias

- Next.js
- React
- Tailwind CSS
- Supabase Database e Storage
- Groq API
- Twilio WhatsApp

## Rotas

- `/` - landing page
- `/chatbot` - abertura de chamados
- `/login` - login admin ou morador
- `/admin` - painel administrativo
- `/morador` - painel do morador
- `/documentacao` - documentação do fluxo

## Como Rodar Localmente

Instale as dependências:

```bash
npm install
```

Crie o arquivo de ambiente:

```bash
copy .env.local.example .env.local
```

Inicie o servidor:

```bash
npm run dev
```

Acesse:

```text
http://localhost:3000
```

No PowerShell do Windows, se `npm` for bloqueado por política de execução, use:

```bash
npm.cmd run dev
```

## Variáveis De Ambiente

Exemplo:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role

ADMIN_USER=admin
ADMIN_PASSWORD=troque-esta-senha
ADMIN_SESSION_SECRET=gere-uma-string-longa-e-aleatoria

GROQ_API_KEY=sua-chave-da-groq

TWILIO_ACCOUNT_SID=seu-account-sid
TWILIO_AUTH_TOKEN=seu-auth-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

Observações:

- `.env.local` não deve ser enviado para o GitHub.
- `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` e `TWILIO_AUTH_TOKEN` são segredos.
- Em produção, use valores fortes para `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET`.

## Supabase

1. Crie um projeto no Supabase.
2. Copie `Project URL`, `publishable/anon key` e `service_role key`.
3. Preencha o `.env.local`.
4. No SQL Editor do Supabase, execute o arquivo:

```text
supabase/schema.sql
```

O schema cria:

- tabela `usuarios`
- tabela `chamados`
- índices para status e data
- bucket público `chamados` no Storage
- permissões necessárias para uso via API

Para validar a integração, abra um chamado pelo chatbot e confira:

```text
Table Editor > usuarios
Table Editor > chamados
Storage > chamados
```

## Twilio WhatsApp

O projeto usa o Twilio Sandbox para envio gratuito de notificações.

1. Acesse o console Twilio.
2. Vá em `Messaging > Try it out > Send a WhatsApp message`.
3. Envie o código do sandbox pelo WhatsApp, por exemplo:

```text
join chance-natural
```

para:

```text
+1 415 523 8886
```

4. Preencha no `.env.local`:

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

5. Reinicie o servidor.
6. Crie um chamado com o mesmo telefone que entrou no sandbox.
7. Altere o status no painel admin.

No sandbox gratuito, o Twilio só envia mensagens para números que fizeram o `join`.

## Login

### Administrador

O admin usa sessão segura por cookie HTTP-only. As credenciais vêm do `.env.local`:

```env
ADMIN_USER=
ADMIN_PASSWORD=
```

### Morador

O morador acessa com:

```text
Login: nome informado no chamado
Senha: telefone informado no chamado
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Deploy

Sugestão: Vercel.

1. Suba o projeto para um repositório GitHub.
2. Importe o repositório na Vercel.
3. Configure as mesmas variáveis do `.env.local` em `Project Settings > Environment Variables`.
4. Rode o deploy.
5. Teste chatbot, Supabase, login admin, alteração de status e notificação.

## Checklist De Entrega

- Chatbot registra chamados
- Supabase salva usuários e chamados
- Storage salva imagens
- Painel admin lista e altera status
- Dashboard mostra estatísticas
- Morador acompanha seus chamados
- Twilio envia notificação ao alterar status
- Build passa com `npm run build`
- README contém instruções de execução
