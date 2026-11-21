# SCA Associados

Protótipo local de uma aplicação web para gestão de associados, criado com React, TypeScript e Vite.

## Executar localmente

Requer Node.js 20.19+ ou 22.12+.

```powershell
npm install
npm run dev
```

Abra o endereço local mostrado pelo Vite (por padrão, `http://localhost:5173`).

## Build de produção

```powershell
npm run build
npm run preview
```

## Estado atual

- Interface em português, adaptável a desktop, tablet e celular.
- Navegação entre visão geral, associados, dependentes, movimentações e relatórios.
- Busca e filtro de situação no diretório de associados.
- O formulário de associado cria apenas uma entrada temporária em memória no navegador.
- Sem credenciais Supabase, o app usa dados fictícios de demonstração.
- Com Supabase configurado, o app exige login e permite consultar, criar e editar associados, dependentes e débitos, além do resumo mensal. Exclusão não é oferecida.
- Formulários de associado (59 campos), dependente (9) e débito (10) incluem todos os campos das tabelas legadas `Associad`, `Depen` e `Movdeb`; os identificadores técnicos `sca_id` são gerados pelo banco e não editáveis.
- Dependentes e débitos continuam vinculados por unidade e matrícula, com busca que trata zeros à esquerda nos códigos legados.
- Relatórios: resume quantidade e valor dos débitos por mês no período escolhido, usando a função SQL `monthly_debit_summary` definida em `supabase/migrations/20261121141500_monthly_debit_summary.sql`.

## Configuração Supabase

1. Habilite Supabase Auth com email e senha e crie um usuário autorizado para teste.
2. Confirme que as tabelas e campos correspondem às definições DDL instaladas em `public.associad`, `public.depen` e `public.movdeb`.
3. Execute `supabase/migrations/20261122150000_enable_authenticated_record_writes.sql` no SQL Editor do projeto Supabase. A migration adiciona `sca_id` identity e índices únicos sem substituir linhas de negócio, concede `SELECT`, `INSERT` e `UPDATE` aos usuários `authenticated`, cria políticas RLS para esses dois tipos de gravação e revoga `DELETE`. Ela não exclui nem reinicializa dados.
4. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do painel **Connect** do Supabase. Não compartilhe os valores no chat.
5. Reinicie `npm run dev`, entre com a conta autorizada e valide leitura, criação e edição antes de uso operacional.

Execute também a migration SQL para criar a função de agregação mensal antes de abrir **Relatórios**. Ela é `SECURITY INVOKER`, exige `EXECUTE` para `authenticated` e respeita os grants e RLS de `public.movdeb`.

**Escopo de acesso:** a migration autoriza todos os usuários autenticados a inserir e atualizar qualquer linha nas três tabelas; não há política por usuário/linha. Use somente se o projeto restringir cadastro/convites aos usuários confiáveis pretendidos. As telas permitem visualizar e editar todos os campos do DDL, inclusive informações pessoais e valores financeiros. RLS/grants do Supabase são o limite de segurança; a interface não restringe os dados por coluna. Nunca use ou exponha `service_role`/secret key no front-end.
