# Controle Vovô 👴📅

Aplicativo web para controlar os serviços prestados ao meu avô (**Cuidadora** e
**Fisioterapia**) no formato de uma agenda mensal. Marque os dias em que cada serviço
foi prestado e o app calcula, no fim do mês, quanto pagar a cada um e quanto cabe a
cada pessoa que divide o custo.

## Funcionalidades

- 📅 **Agenda mensal**: toque em um dia para marcar/desmarcar os serviços prestados.
- 💰 **Resumo (dashboard)**: total por serviço (dias × valor), total do mês e **valor por pessoa** (dividido por 4 por padrão).
- ⚙️ **Ajustes**: editar nome, cor e **valor por dia** de cada serviço, adicionar/remover serviços e mudar o número de pessoas.
- Dados salvos na nuvem (Neon) — persistem entre acessos e dispositivos.
- Feito para ser **fácil de usar** (fontes grandes, alto contraste) e funciona muito bem no **celular**.

## Tecnologias

- [Next.js](https://nextjs.org) (App Router) + TypeScript + Tailwind CSS
- [Neon](https://neon.com) (banco PostgreSQL serverless, sem pausa de projeto)
- Hospedagem na [Vercel](https://vercel.com)

## Como rodar localmente

1. **Instale as dependências**
   ```bash
   npm install
   ```

2. **Crie um projeto no Neon** (gratuito) em https://neon.com.

3. **Crie as tabelas**: no painel do Neon, abra o **SQL Editor**, cole o conteúdo de
   [`db/schema.sql`](db/schema.sql) e execute.

4. **Configure a variável de ambiente**: crie o arquivo `.env.local` na raiz do projeto
   com a connection string do Neon (botão **Connect** no painel do projeto):
   ```
   DATABASE_URL=postgresql://usuario:senha@ep-xxxx.sa-east-1.aws.neon.tech/neondb?sslmode=require
   ```
   A `DATABASE_URL` é usada só no servidor (Server Actions do Next.js) e nunca vai para
   o navegador. **Não** use o prefixo `NEXT_PUBLIC_` nela.

5. **Rode o app**
   ```bash
   npm run dev
   ```
   Abra http://localhost:3000.

## Como colocar no ar (deploy)

1. Suba o código para um repositório no **GitHub**.
2. Garanta que o passo 3 acima (rodar o `db/schema.sql`) já foi feito no Neon.
3. Em https://vercel.com, clique em **Add New → Project** e importe o repositório.
4. Em **Environment Variables**, adicione `DATABASE_URL` (o mesmo valor do `.env.local`).
5. Clique em **Deploy**. Pronto — o site fica no ar numa URL da Vercel.

> Os planos gratuitos da Vercel e do Neon são suficientes para esse uso. No Neon o
> banco "dorme" quando fica sem uso, mas acorda sozinho em menos de um segundo na
> próxima requisição — o projeto nunca é pausado.

## Migrar os dados antigos do Supabase

Só é preciso uma vez, se você já tinha dias marcados no Supabase.

1. No Supabase, **restaure o projeto** se ele estiver pausado.
2. Pegue a connection string em **Connect → Session pooler** (porta 5432).
3. No Neon, rode o [`db/schema.sql`](db/schema.sql) e depois apague os dados de exemplo:
   ```sql
   truncate services, service_entries, app_settings;
   ```
4. Copie os dados (precisa do `pg_dump`/`psql`, ex.: `sudo apt install postgresql-client`,
   numa versão igual ou maior que a do Postgres do Supabase):
   ```bash
   pg_dump "URL_DO_SUPABASE" --data-only --no-owner --no-privileges \
     -t public.services -t public.service_entries -t public.app_settings \
     > dados.sql
   psql "URL_DO_NEON" -f dados.sql
   ```
5. Confira no app se os dias marcados apareceram. Depois disso as variáveis
   `NEXT_PUBLIC_SUPABASE_*` podem ser apagadas da Vercel e o projeto do Supabase excluído.

## Sobre privacidade / acesso

O link é **aberto** (sem senha), conforme combinado. Se um dia quiser proteger o acesso,
o caminho mais simples é uma senha única (comparada a uma variável de ambiente) checada
nas Server Actions de [`lib/actions.ts`](lib/actions.ts) — sem mudar o modelo de dados.
