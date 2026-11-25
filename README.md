# SCA Associados

Protótipo local de uma aplicação web para gestão de associados, criado com React, TypeScript e Vite.

## Executar localmente

Requer Node.js 20.19+ ou 22.12+.

```powershell
npm install
npm run dev
```

Abra o endereço local mostrado pelo Vite (por padrão, `http://localhost:5173`).

No Windows, também é possível iniciar o app e abrir o navegador executando `executar-app.bat` na pasta do projeto. Mantenha a janela do terminal aberta enquanto usa o app; pressione `Ctrl+C` nela para encerrar o servidor. Se as dependências ainda não estiverem instaladas, execute `npm install` uma vez nessa pasta.

## Build de produção

```powershell
npm run build
npm run preview
```

## Estado atual

- Interface em português, adaptável a desktop, tablet e celular.
- Navegação entre visão geral, associados, dependentes, movimentações Movdeb e MMO, relatórios, consulta de saldo, filiais, empresas, embarcações, fichas financeiras/de débitos e pagamentos de estivadores.
- Busca e filtro de situação no diretório de associados.
- O formulário de associado cria apenas uma entrada temporária em memória no navegador.
- Sem credenciais Supabase, o app usa dados fictícios de demonstração.
- Com Supabase configurado, o app exige login e permite consultar, criar e editar associados, dependentes e débitos, além do resumo mensal. Exclusão não é oferecida.
- Movimento MMO: pesquisa o associado, consulta os lançamentos da tabela `public.movmmo` por unidade e matrícula e permite criar/editar todos os 16 campos do DDL, sem exclusão.
- Pagamento de estivadores: consulta, cria e edita os 14 campos de `public."Estiva01"`, incluindo a opção booleana `AOLARGO`; cada registro recebe um `sca_id` técnico para permitir edição mesmo sem chave primária no DDL. Exclusão não é oferecida. A migration cria a tabela vazia se necessário; execute também o script de conversão/importação para carregar os registros existentes.
- Os cadastros Filiais, Empresas, Embarcação, Ficha financeira e Ficha de débitos permitem consulta paginada, criação e edição. A ficha financeira mostra um resumo de colunas na lista; todos os campos são acessíveis no formulário.
- Formulários de associado (59 campos), dependente (9) e débito (10) incluem todos os campos das tabelas legadas `Associad`, `Depen` e `Movdeb`; os identificadores técnicos `sca_id` são gerados pelo banco e não editáveis.
- Dependentes e débitos continuam vinculados por unidade e matrícula, com busca que trata zeros à esquerda nos códigos legados.
- Relatórios: resume quantidade e valor dos débitos por mês no período escolhido, usando a função SQL `monthly_debit_summary` definida em `supabase/migrations/20261121141500_monthly_debit_summary.sql`.
- Consulta de saldo: pede filial, matrícula e datas; agrega por mês `public.fichafin.geral_fin - public.fichadeb.vlr_fin`. Como as fichas são mensais, datas em qualquer dia de um mês incluem o mês-calendário completo. Executa a agregação no banco por `public.member_period_balance`.

## Configuração Supabase

1. Habilite Supabase Auth com email e senha e crie um usuário autorizado para teste.
2. Confirme que as tabelas e campos correspondem às definições DDL instaladas em `public.associad`, `public.depen` e `public.movdeb`.
3. Execute `supabase/migrations/20261122150000_enable_authenticated_record_writes.sql` no SQL Editor do projeto Supabase. A migration adiciona `sca_id` identity e índices únicos sem substituir linhas de negócio, concede `SELECT`, `INSERT` e `UPDATE` aos usuários `authenticated`, cria políticas RLS para esses dois tipos de gravação e revoga `DELETE`. Ela não exclui nem reinicializa dados.
4. Execute também `supabase/migrations/20261123161500_enable_reference_table_writes.sql` para habilitar esses cinco novos cadastros. Confirme os nomes/colunas no schema exposto antes de aplicar. Ela também adiciona IDs técnicos, permite leitura/criação/edição a todos os autenticados e não habilita exclusão.
5. Execute `supabase/migrations/20261123163000_enable_reference_table_reads.sql` para permitir que os usuários autenticados consultem as cinco tabelas novas sob RLS.
6. Execute `supabase/migrations/20261123165000_enable_mmo_movement_crud.sql` para adicionar `sca_id` e habilitar leitura, criação e edição de `public.movmmo` por todos os usuários autenticados, sem exclusão.
7. Execute `supabase/migrations/20261123174000_member_period_balance.sql` para criar a função de saldo, que é `SECURITY INVOKER` e respeita os grants e RLS de `public.fichafin` e `public.fichadeb`.
8. Execute `supabase/migrations/20261123174500_enable_estiva01_crud.sql` para criar `public."Estiva01"` caso ainda não exista, adicionar o identificador técnico e habilitar leitura, criação e edição por usuários autenticados, sem exclusão. Essa migration não carrega os registros do DBF; execute também o script de conversão/importação `Estiva01.sql` para importar as linhas existentes.
9. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do painel **Connect** do Supabase. Não compartilhe os valores no chat.
10. Reinicie `npm run dev`, entre com a conta autorizada e valide leitura, criação e edição antes de uso operacional.

Execute também a migration SQL para criar a função de agregação mensal antes de abrir **Relatórios**. Ela é `SECURITY INVOKER`, exige `EXECUTE` para `authenticated` e respeita os grants e RLS de `public.movdeb`.

**Escopo de acesso:** as migrations autorizam todos os usuários autenticados a inserir e atualizar qualquer linha nas dez tabelas usadas pelo app; não há política por usuário/linha. Use somente se o projeto restringir cadastro/convites aos usuários confiáveis pretendidos. As telas permitem visualizar e editar campos pessoais e financeiros. RLS/grants do Supabase são o limite de segurança; a interface não restringe os dados por coluna. Nunca use ou exponha `service_role`/secret key no front-end.
