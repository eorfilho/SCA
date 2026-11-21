import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  FileText,
  Filter,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  LoaderCircle,
  Menu,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { RecordEditor } from "./components/RecordEditor";
import { associateFields, debitFields, dependentFields, recordFieldNames } from "./lib/record-fields";
import { supabaseClient } from "./lib/supabase";

type PageId = "overview" | "associates" | "dependents" | "movements" | "reports";
type Status = "Ativo" | "Afastado" | "Inativo";

type Associate = {
  recordKey?: string;
  recordId?: string;
  id: string;
  name: string;
  branch: string;
  category: string;
  since: string;
  status?: Status;
};

const navigation: { id: PageId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "associates", label: "Associados", icon: UsersRound },
  { id: "dependents", label: "Dependentes", icon: HeartHandshake },
  { id: "movements", label: "Movimentações", icon: WalletCards },
  { id: "reports", label: "Relatórios", icon: ChartNoAxesCombined },
];

const startingAssociates: Associate[] = [
  { id: "000184", name: "Associado Exemplo 001", branch: "Matriz", category: "Efetivo", since: "12/04/2018", status: "Ativo" },
  { id: "000276", name: "Associado Exemplo 002", branch: "Matriz", category: "Efetivo", since: "03/09/2019", status: "Ativo" },
  { id: "000391", name: "Associado Exemplo 003", branch: "Filial Norte", category: "Contribuinte", since: "27/02/2020", status: "Afastado" },
  { id: "000428", name: "Associado Exemplo 004", branch: "Matriz", category: "Efetivo", since: "15/06/2021", status: "Ativo" },
  { id: "000512", name: "Associado Exemplo 005", branch: "Filial Sul", category: "Aposentado", since: "08/11/2016", status: "Inativo" },
  { id: "000637", name: "Associado Exemplo 006", branch: "Filial Norte", category: "Efetivo", since: "19/01/2022", status: "Ativo" },
  { id: "000744", name: "Associado Exemplo 007", branch: "Matriz", category: "Contribuinte", since: "06/08/2023", status: "Ativo" },
];

const dependents = [
  { name: "Dependente Exemplo 001", member: "Associado Exemplo 001", relation: "Cônjuge", birth: "14/06/1985", status: "Ativo" },
  { name: "Dependente Exemplo 002", member: "Associado Exemplo 002", relation: "Filho(a)", birth: "09/02/2011", status: "Ativo" },
  { name: "Dependente Exemplo 003", member: "Associado Exemplo 004", relation: "Filho(a)", birth: "23/10/2015", status: "Ativo" },
  { name: "Dependente Exemplo 004", member: "Associado Exemplo 006", relation: "Cônjuge", birth: "30/04/1982", status: "Pendente" },
];

const movements = [
  { code: "MOV-2026-0418", date: "18/11/2026", member: "Associado Exemplo 001", type: "Atualização cadastral", status: "Concluída" },
  { code: "MOV-2026-0417", date: "17/11/2026", member: "Associado Exemplo 003", type: "Inclusão de dependente", status: "Em análise" },
  { code: "MOV-2026-0416", date: "16/11/2026", member: "Associado Exemplo 006", type: "Alteração de situação", status: "Concluída" },
  { code: "MOV-2026-0415", date: "14/11/2026", member: "Associado Exemplo 002", type: "Atualização cadastral", status: "Concluída" },
];

const pageTitles: Record<PageId, { title: string; subtitle: string }> = {
  overview: { title: "Visão geral", subtitle: "Acompanhe os principais indicadores da associação." },
  associates: { title: "Associados", subtitle: "Consulte e gerencie os cadastros de associados." },
  dependents: { title: "Dependentes", subtitle: "Visualize os dependentes vinculados aos associados." },
  movements: { title: "Movimentações", subtitle: "Acompanhe as atualizações recentes dos cadastros." },
  reports: { title: "Relatórios", subtitle: "Acesse resumos e relatórios da associação." },
};

const monthlyActivity = [
  { month: "Jun", value: 38 },
  { month: "Jul", value: 54 },
  { month: "Ago", value: 47 },
  { month: "Set", value: 70 },
  { month: "Out", value: 61 },
  { month: "Nov", value: 84 },
];

function StatusBadge({ status }: { status: string }) {
  const tone = status === "Ativo" || status === "Concluída"
    ? "success"
    : status === "Afastado" || status === "Em análise" || status === "Pendente"
      ? "warning"
      : "neutral";

  return <span className={`status-badge status-badge--${tone}`}><span />{status}</span>;
}

function App() {
  return supabaseClient
    ? <AuthenticatedApp client={supabaseClient} />
    : <DemoApp />;
}

function DemoApp() {
  const [page, setPage] = useState<PageId>("overview");
  const [associates, setAssociates] = useState(startingAssociates);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [newMember, setNewMember] = useState({ id: "", name: "", branch: "Matriz" });

  const filteredAssociates = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");

    return associates.filter((associate) => {
      const matchesSearch = !query
        || associate.name.toLocaleLowerCase("pt-BR").includes(query)
        || associate.id.includes(query)
        || associate.branch.toLocaleLowerCase("pt-BR").includes(query);
      const matchesStatus = statusFilter === "Todos" || associate.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [associates, search, statusFilter]);

  const selectPage = (nextPage: PageId) => {
    setPage(nextPage);
    setIsSidebarOpen(false);
  };

  const openNewMember = () => {
    setFormError("");
    setNewMember({ id: "", name: "", branch: "Matriz" });
    setIsModalOpen(true);
  };

  const addMember = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = newMember.id.trim();
    const name = newMember.name.trim();

    if (!id || !name) {
      setFormError("Preencha a matrícula e o nome de demonstração.");
      return;
    }

    if (associates.some((associate) => associate.id === id)) {
      setFormError("Essa matrícula já está na lista de demonstração.");
      return;
    }

    setAssociates((current) => [
      { id, name, branch: newMember.branch, category: "Efetivo", since: "Hoje", status: "Ativo" },
      ...current,
    ]);
    setIsModalOpen(false);
  };

  const currentPage = pageTitles[page];
  const today = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="app-shell">
      {isSidebarOpen && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setIsSidebarOpen(false)} />}
      <aside className={`sidebar ${isSidebarOpen ? "sidebar--open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><span>S</span></div>
          <div className="brand-copy"><strong>SCA</strong><span>Gestão de associados</span></div>
          <button className="icon-button sidebar-close" aria-label="Fechar menu" onClick={() => setIsSidebarOpen(false)}><X size={18} /></button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon"><BriefcaseBusiness size={16} /></div>
          <div className="workspace-copy"><strong>Associação</strong><span>Ambiente local</span></div>
          <ChevronDown size={16} className="workspace-chevron" />
        </div>

        <nav className="primary-nav" aria-label="Navegação principal">
          <span className="nav-section-label">MENU PRINCIPAL</span>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-link ${page === id ? "nav-link--active" : ""}`}
              onClick={() => selectPage(id)}
              aria-current={page === id ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {id === "movements" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon"><CircleHelp size={17} /></div>
            <div><strong>Precisa de ajuda?</strong><span>Consulte o guia do sistema</span></div>
            <ArrowRight size={15} />
          </div>
          <div className="profile">
            <div className="avatar avatar--profile">SC</div>
            <div className="profile-copy"><strong>Equipe SCA</strong><span>Administrador</span></div>
            <button className="icon-button profile-menu" aria-label="Opções do perfil"><ChevronDown size={16} /></button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" aria-label="Abrir menu" onClick={() => setIsSidebarOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumb"><span>SCA</span><span className="breadcrumb-divider">/</span><strong>{currentPage.title}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="topbar-date"><CalendarDays size={16} /><span>{today}</span></div>
            <button className="icon-button notification-button" aria-label="Notificações">
              <Bell size={18} /><i />
            </button>
            <div className="avatar avatar--top">SC</div>
          </div>
        </header>

        <div className="page-content">
          <div className="demo-notice">
            <div className="demo-notice-icon"><ShieldCheck size={17} /></div>
            <p><strong>Modo de demonstração</strong><span> Dados fictícios neste navegador. Ainda não há conexão com o Supabase.</span></p>
            <span className="demo-pill">LOCAL</span>
          </div>

          <div className="page-heading">
            <div>
              <p className="eyebrow">{page === "overview" ? "ASSOCIAÇÃO" : "GESTÃO DE CADASTROS"}</p>
              <h1>{currentPage.title}</h1>
              <p className="page-subtitle">{currentPage.subtitle}</p>
            </div>
            {page === "associates" && (
              <button className="button button--primary" onClick={openNewMember}><Plus size={17} />Novo associado</button>
            )}
          </div>

          {page === "overview" && (
            <Overview
              onOpenAssociates={() => selectPage("associates")}
              onAddAssociate={openNewMember}
            />
          )}
          {page === "associates" && (
            <AssociateDirectory
              associates={filteredAssociates}
              search={search}
              onSearch={setSearch}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              onAdd={openNewMember}
            />
          )}
          {page === "dependents" && <DependentsPage />}
          {page === "movements" && <MovementsPage />}
          {page === "reports" && <ReportsPage />}

          <footer className="page-footer">
            <span>SCA · Sistema de Cadastro de Associados</span>
            <span>Protótipo local · {new Date().getFullYear()}</span>
          </footer>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsModalOpen(false);
        }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div><span className="modal-icon"><UsersRound size={19} /></span><div><h2 id="modal-title">Adicionar demonstração</h2><p>O registro existe apenas na memória desta página.</p></div></div>
              <button className="icon-button" aria-label="Fechar" onClick={() => setIsModalOpen(false)}><X size={19} /></button>
            </div>
            <form onSubmit={addMember}>
              <label className="form-field">Matrícula de exemplo<input autoFocus value={newMember.id} onChange={(event) => setNewMember({ ...newMember, id: event.target.value })} placeholder="Ex.: DEMO-001" /></label>
              <label className="form-field">Nome demonstrativo<input value={newMember.name} onChange={(event) => setNewMember({ ...newMember, name: event.target.value })} placeholder="Ex.: Associado Teste" /></label>
              <label className="form-field">Unidade<select value={newMember.branch} onChange={(event) => setNewMember({ ...newMember, branch: event.target.value })}><option>Matriz</option><option>Filial Norte</option><option>Filial Sul</option></select></label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button type="button" className="button button--secondary" onClick={() => setIsModalOpen(false)}>Cancelar</button><button type="submit" className="button button--primary"><Check size={16} />Adicionar ao protótipo</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function Overview({ onOpenAssociates, onAddAssociate }: {
  onOpenAssociates: () => void;
  onAddAssociate: () => void;
}) {
  return (
    <>
      <section className="metrics-grid" aria-label="Indicadores de demonstração">
        <MetricCard title="Associados cadastrados" value="1.284" delta="+4,8%" description="em relação ao mês anterior" icon={UsersRound} tone="green" />
        <MetricCard title="Cadastros ativos" value="1.216" delta="+2,3%" description="em relação ao mês anterior" icon={ShieldCheck} tone="blue" />
        <MetricCard title="Dependentes" value="536" delta="+1,2%" description="em relação ao mês anterior" icon={HeartHandshake} tone="purple" />
        <MetricCard title="Movimentações pendentes" value="12" delta="3 urgentes" description="aguardando análise" icon={Clock3} tone="orange" />
      </section>

      <section className="overview-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div><h2>Atividade cadastral</h2><p>Novas movimentações nos últimos 6 meses</p></div>
            <button className="select-button">Últimos 6 meses<ChevronDown size={15} /></button>
          </div>
          <div className="chart-summary"><strong>248</strong><span>movimentações registradas</span><span className="trend"><ArrowUpRight size={15} /> 8,4%</span></div>
          <div className="chart" role="img" aria-label="Gráfico ilustrativo de atividade mensal de junho a novembro">
            <div className="chart-axis"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
            <div className="chart-body">
              <div className="chart-gridlines"><i /><i /><i /><i /><i /></div>
              <div className="chart-bars">
                {monthlyActivity.map(({ month, value }) => (
                  <div className="chart-column" key={month}><div className={`chart-bar ${month === "Nov" ? "chart-bar--highlight" : ""}`} style={{ height: `${value}%` }}><span>{value}</span></div><small>{month}</small></div>
                ))}
              </div>
            </div>
          </div>
          <div className="chart-legend"><span><i /> Movimentações</span><span className="chart-footnote">Visualização demonstrativa</span></div>
        </div>

        <div className="panel quick-panel">
          <div className="panel-heading"><div><h2>Acesso rápido</h2><p>Atalhos para tarefas comuns</p></div><SlidersHorizontal size={17} className="muted-icon" /></div>
          <button className="quick-action" onClick={onOpenAssociates}><span className="quick-action-icon quick-action-icon--green"><UsersRound size={18} /></span><span><strong>Consultar associados</strong><small>Pesquise e visualize cadastros</small></span><ArrowRight size={17} /></button>
          <button className="quick-action" onClick={onAddAssociate}><span className="quick-action-icon quick-action-icon--blue"><Plus size={18} /></span><span><strong>Novo cadastro</strong><small>Adicionar ao protótipo local</small></span><ArrowRight size={17} /></button>
          <div className="pending-card"><div className="pending-card-icon"><Bell size={17} /></div><div><strong>12 itens para revisar</strong><span>3 movimentações precisam de atenção</span></div><ArrowRight size={16} /></div>
        </div>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div><h2>Associados recentes</h2><p>Visualização com dados de demonstração</p></div>
          <button className="text-button" onClick={onOpenAssociates}>Ver associados<ArrowRight size={16} /></button>
        </div>
        <AssociateTable associates={startingAssociates.slice(0, 4)} compact />
      </section>
    </>
  );
}

function MetricCard({ title, value, delta, description, icon: Icon, tone }: {
  title: string; value: string; delta: string; description: string; icon: LucideIcon; tone: string;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-icon--${tone}`}><Icon size={19} strokeWidth={1.8} /></div>
      <div className="metric-title">{title}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot"><span className={tone === "orange" ? "metric-attention" : "metric-change"}>{tone !== "orange" && <ArrowUpRight size={14} />}{delta}</span><span>{description}</span></div>
    </article>
  );
}

function AssociateDirectory({ associates, search, onSearch, statusFilter, onStatusFilter, onAdd }: {
  associates: Associate[]; search: string; onSearch: (value: string) => void; statusFilter: string;
  onStatusFilter: (value: string) => void; onAdd: () => void;
}) {
  return (
    <section className="panel directory-panel">
      <div className="directory-toolbar">
        <div><h2>Todos os associados</h2><p>{associates.length} registros fictícios nesta visualização</p></div>
        <div className="directory-actions">
          <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar por nome, matrícula..." /><kbd>⌘ K</kbd></label>
          <label className="filter-select"><Filter size={16} /><select value={statusFilter} onChange={(event) => onStatusFilter(event.target.value)} aria-label="Filtrar por situação"><option>Todos</option><option>Ativo</option><option>Afastado</option><option>Inativo</option></select></label>
          <button className="button button--primary directory-add" onClick={onAdd}><Plus size={17} /><span>Novo associado</span></button>
        </div>
      </div>
      <AssociateTable associates={associates} />
      {associates.length === 0 && <div className="empty-state"><Search size={24} /><strong>Nenhum resultado</strong><span>Tente outro nome, matrícula ou situação.</span></div>}
      <div className="table-pagination"><span>Exibindo <strong>{associates.length}</strong> registros fictícios</span><div><button disabled aria-label="Página anterior">‹</button><button className="pagination-current">1</button><button disabled aria-label="Próxima página">›</button></div></div>
    </section>
  );
}

function AssociateTable({ associates, compact = false, showStatus = true, recordLabel = "Cadastro demonstrativo", onEdit }: {
  associates: Associate[];
  compact?: boolean;
  showStatus?: boolean;
  recordLabel?: string;
  onEdit?: (associate: Associate) => void;
}) {
  const showActions = !compact && (showStatus || Boolean(onEdit));
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>ASSOCIADO</th><th>MATRÍCULA</th><th>UNIDADE</th><th>{showStatus ? "CATEGORIA" : "TIPO"}</th><th>ADMISSÃO</th>{showStatus && <th>SITUAÇÃO</th>}{showActions && <th aria-label="Ações" />}</tr></thead>
        <tbody>
          {associates.map((associate, index) => (
            <tr key={associate.recordKey ?? associate.id}>
              <td><div className="member-cell"><div className={`avatar member-avatar member-avatar--${index % 4}`}>{initials(associate.name)}</div><span><strong>{associate.name}</strong><small>{recordLabel}</small></span></div></td>
              <td><span className="member-code">{associate.id}</span></td><td>{associate.branch}</td><td>{associate.category}</td><td>{associate.since}</td>{showStatus && <td>{associate.status && <StatusBadge status={associate.status} />}</td>}
              {showActions && <td>{onEdit
                ? <button className="row-action" aria-label={`Editar ${associate.name}`} title="Editar cadastro" onClick={() => onEdit(associate)}><Pencil size={15} /></button>
                : <button className="row-action" aria-label={`Mais opções para ${associate.name}`}><ChevronDown size={16} /></button>}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DependentsPage() {
  return (
    <section className="panel directory-panel">
      <div className="directory-toolbar"><div><h2>Dependentes cadastrados</h2><p>{dependents.length} registros fictícios nesta visualização</p></div><label className="search-field"><Search size={17} /><input placeholder="Buscar dependente..." /><kbd>⌘ K</kbd></label></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>DEPENDENTE</th><th>ASSOCIADO TITULAR</th><th>PARENTESCO</th><th>NASCIMENTO</th><th>SITUAÇÃO</th></tr></thead><tbody>
        {dependents.map((dependent, index) => <tr key={dependent.name}><td><div className="member-cell"><div className={`avatar member-avatar member-avatar--${index % 4}`}>{initials(dependent.name)}</div><span><strong>{dependent.name}</strong><small>Cadastro demonstrativo</small></span></div></td><td>{dependent.member}</td><td>{dependent.relation}</td><td>{dependent.birth}</td><td><StatusBadge status={dependent.status} /></td></tr>)}
      </tbody></table></div>
      <div className="table-pagination"><span>Exibindo <strong>{dependents.length}</strong> registros fictícios</span><div><button disabled>‹</button><button className="pagination-current">1</button><button disabled>›</button></div></div>
    </section>
  );
}

function MovementsPage() {
  return (
    <section className="panel directory-panel">
      <div className="directory-toolbar"><div><h2>Movimentações recentes</h2><p>Atualizações cadastrais de demonstração</p></div><button className="filter-select"><Filter size={16} />Filtrar<ChevronDown size={14} /></button></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>PROTOCOLO</th><th>DATA</th><th>ASSOCIADO</th><th>TIPO</th><th>SITUAÇÃO</th><th aria-label="Ações" /></tr></thead><tbody>
        {movements.map((movement) => <tr key={movement.code}><td><span className="member-code">{movement.code}</span></td><td>{movement.date}</td><td><strong className="table-strong">{movement.member}</strong></td><td>{movement.type}</td><td><StatusBadge status={movement.status} /></td><td><button className="row-action" aria-label={`Abrir ${movement.code}`}><ArrowRight size={16} /></button></td></tr>)}
      </tbody></table></div>
      <div className="table-pagination"><span>Exibindo <strong>{movements.length}</strong> movimentações fictícias</span><div><button disabled>‹</button><button className="pagination-current">1</button><button disabled>›</button></div></div>
    </section>
  );
}

function ReportsPage() {
  const reports = [
    { title: "Quadro de associados", description: "Resumo por situação, categoria e unidade.", icon: UsersRound },
    { title: "Movimentações do período", description: "Histórico de alterações cadastrais.", icon: FileText },
    { title: "Dependentes vinculados", description: "Visão geral de vínculos cadastrados.", icon: HeartHandshake },
  ];

  return (
    <>
      <div className="report-intro"><div className="report-intro-icon"><ChartNoAxesCombined size={22} /></div><div><strong>Relatórios da associação</strong><p>Os relatórios serão conectados às consultas do banco após a integração.</p></div></div>
      <section className="report-grid">
        {reports.map(({ title, description, icon: Icon }) => <article className="panel report-card" key={title}><span className="report-icon"><Icon size={19} /></span><h2>{title}</h2><p>{description}</p><button disabled className="button button--secondary"><Download size={16} />Disponível após integração</button></article>)}
      </section>
      <div className="security-note"><ShieldCheck size={18} /><span><strong>Privacidade em primeiro lugar.</strong> Relatórios com informações pessoais devem respeitar as permissões e políticas RLS do Supabase.</span></div>
    </>
  );
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

type AssociateRecord = {
  sca_id: number | string;
  cod_fil: string | null;
  mat_ass: string | null;
  nom_ass: string | null;
  tipo_ass: string | null;
  adm_ass: string | null;
};

type DependentRecord = {
  sca_id: number | string;
  cod_fil: string | null;
  mat_ass: string | null;
  seq_dep: string | null;
  nom_dep: string | null;
  codpar_dep: string | null;
  nasc_dep: string | null;
  cadas_dep: string | null;
  saida_dep: string | null;
  sex_dep: string | null;
};

type DebitMovementRecord = {
  sca_id: number | string;
  cod_fil: string | null;
  dat_deb: string | null;
  mat_ass: string | null;
  doc_deb: string | null;
  cod_emp: string | null;
  tip_deb: string | null;
  hist_deb: string | null;
  vlr_deb: number | string | null;
  flag_deb: string | null;
  ref_deb: string | null;
};

type MonthlyDebitSummaryRecord = {
  month_start: string;
  movement_count: number | string;
  total_amount: number | string;
};

type AssociateLookupRecord = {
  cod_fil: string;
  mat_ass: string;
  nom_ass: string | null;
};

type SelectedAssociate = {
  branch: string;
  membership: string;
  name: string;
};

const LIVE_PAGE_SIZE = 50;

function AuthenticatedApp({ client }: { client: SupabaseClient }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthError("");
      setIsCheckingSession(false);
    });

    client.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError(error.message);
        setSession(data.session);
        setIsCheckingSession(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAuthError(error instanceof Error ? error.message : "Não foi possível verificar a sessão.");
        setIsCheckingSession(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [client]);

  if (isCheckingSession) {
    return <LoadingScreen label="Verificando sessão..." />;
  }

  if (!session) {
    return <LoginScreen client={client} initialError={authError} />;
  }

  return (
    <LiveAssociatesScreen
      client={client}
      session={session}
      signOutError={authError}
      onSignOut={async () => {
        const { error } = await client.auth.signOut();
        if (error) setAuthError(error.message);
      }}
    />
  );
}

function LoadingScreen({ label }: { label: string }) {
  return <main className="connection-loading"><LoaderCircle size={25} className="spinner" /><span>{label}</span></main>;
}

function LoginScreen({ client, initialError }: { client: SupabaseClient; initialError: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setErrorMessage(error.message);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Não foi possível entrar. Verifique a conexão.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand login-brand"><div className="brand-mark"><span>S</span></div><div className="brand-copy"><strong>SCA</strong><span>Gestão de associados</span></div></div>
        <div className="login-heading"><span className="login-lock"><ShieldCheck size={20} /></span><p className="eyebrow">ACESSO SEGURO</p><h1>Entre na sua conta</h1><p>Use seu usuário autorizado para acessar os cadastros.</p></div>
        <form onSubmit={submitLogin} className="login-form">
          <label className="form-field">Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seu.email@associacao.org" /></label>
          <label className="form-field">Senha<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" /></label>
          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <button type="submit" className="button button--primary login-submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle size={16} className="spinner" /> : <ShieldCheck size={16} />}
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className="login-footnote"><ShieldCheck size={14} /> Acesso autenticado pelo Supabase. As permissões são aplicadas pelo banco.</p>
      </section>
    </main>
  );
}

function LiveAssociatesScreen({ client, session, signOutError, onSignOut }: {
  client: SupabaseClient;
  session: Session;
  signOutError: string;
  onSignOut: () => Promise<void>;
}) {
  const [activePage, setActivePage] = useState<"associates" | "dependents" | "movements" | "reports">("associates");
  const [records, setRecords] = useState<Associate[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [editingAssociateId, setEditingAssociateId] = useState<string | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchText]);

  const loadAssociates = useCallback(async (signal: AbortSignal) => {
    setIsLoading(true);
    setLoadError("");

    try {
      let request = client
        .from("associad")
        .select("sca_id,cod_fil,mat_ass,nom_ass,tipo_ass,adm_ass", { count: "exact" })
        .order("cod_fil", { ascending: true })
        .order("mat_ass", { ascending: true })
        .range(page * LIVE_PAGE_SIZE, (page + 1) * LIVE_PAGE_SIZE - 1)
        .abortSignal(signal);

      if (search) request = request.ilike("nom_ass", `%${search}%`);

      const { data, error, count } = await request;
      if (signal.aborted) return;
      if (error) {
        setRecords([]);
        setTotal(0);
        setLoadError(error.message);
        return;
      }

      const rows = (data ?? []).filter(isAssociateRecord);
      setRecords(rows.map(toAssociate));
      setTotal(count ?? 0);
    } catch (error: unknown) {
      if (signal.aborted) return;
      setLoadError(error instanceof Error ? error.message : "Falha ao carregar os associados.");
      setRecords([]);
      setTotal(0);
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  }, [client, page, refreshVersion, search]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAssociates(controller.signal);
    return () => controller.abort();
  }, [loadAssociates, session.user.id]);

  const pageCount = Math.ceil(total / LIVE_PAGE_SIZE);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><span>S</span></div><div className="brand-copy"><strong>SCA</strong><span>Gestão de associados</span></div></div>
        <div className="workspace-switcher"><div className="workspace-icon"><BriefcaseBusiness size={16} /></div><div className="workspace-copy"><strong>Associação</strong><span>Supabase conectado</span></div></div>
        <nav className="primary-nav" aria-label="Navegação principal">
          <span className="nav-section-label">MENU PRINCIPAL</span>
          <button className={`nav-link ${activePage === "associates" ? "nav-link--active" : ""}`} aria-current={activePage === "associates" ? "page" : undefined} onClick={() => setActivePage("associates")}><UsersRound size={18} /><span>Associados</span></button>
          <button className={`nav-link ${activePage === "dependents" ? "nav-link--active" : ""}`} aria-current={activePage === "dependents" ? "page" : undefined} onClick={() => setActivePage("dependents")}><HeartHandshake size={18} /><span>Dependentes</span></button>
          <button className={`nav-link ${activePage === "movements" ? "nav-link--active" : ""}`} aria-current={activePage === "movements" ? "page" : undefined} onClick={() => setActivePage("movements")}><WalletCards size={18} /><span>Movimentações</span></button>
          <button className={`nav-link ${activePage === "reports" ? "nav-link--active" : ""}`} aria-current={activePage === "reports" ? "page" : undefined} onClick={() => setActivePage("reports")}><ChartNoAxesCombined size={18} /><span>Relatórios</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><ShieldCheck size={17} /></div><div><strong>Cadastro habilitado</strong><span>Sem opção de exclusão</span></div></div>
          <div className="profile"><div className="avatar avatar--profile">SC</div><div className="profile-copy"><strong>{session.user.email ?? "Usuário autenticado"}</strong><span>Sessão Supabase ativa</span></div><button className="icon-button profile-menu" aria-label="Sair" title="Sair" onClick={() => void onSignOut()}><LogOut size={16} /></button></div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar"><div className="breadcrumb"><span>SCA</span><span className="breadcrumb-divider">/</span><strong>{activePage === "associates" ? "Associados" : activePage === "dependents" ? "Dependentes" : activePage === "movements" ? "Movimentações" : "Relatórios"}</strong></div><div className="topbar-actions"><span className="live-session"><i /> Conectado</span><button className="button button--secondary signout-button" onClick={() => void onSignOut()}><LogOut size={15} />Sair</button></div></header>
        <div className="page-content">
          <div className="demo-notice live-notice"><div className="demo-notice-icon"><ShieldCheck size={17} /></div><p><strong>Supabase conectado</strong><span> Criação e edição autenticadas; exclusão desabilitada.</span></p><span className="demo-pill">EDIÇÃO</span></div>
          <div className="page-heading"><div><p className="eyebrow">GESTÃO DE CADASTROS</p><h1>{activePage === "associates" ? "Associados" : activePage === "dependents" ? "Dependentes" : activePage === "movements" ? "Movimentações" : "Relatórios"}</h1><p className="page-subtitle">{activePage === "associates" ? "Consulte e edite os campos do DDL do cadastro de associados." : activePage === "dependents" ? "Consulte dependentes vinculados a um associado." : activePage === "movements" ? "Consulte débitos e cobranças vinculados a um associado." : "Resumo mensal de débitos para o período selecionado."}</p></div>
            {activePage === "associates" && <button className="button button--primary" onClick={() => setEditingAssociateId(null)}><Plus size={16} />Novo associado</button>}
          </div>
          {activePage === "associates" && <section className="panel directory-panel">
            <div className="directory-toolbar">
              <div><h2>Cadastro de associados</h2><p>{isLoading ? "Consultando registros autorizados..." : `${total.toLocaleString("pt-BR")} registros encontrados`}</p></div>
              <label className="search-field"><Search size={17} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Buscar pelo nome..." aria-label="Buscar associado pelo nome" /><kbd>⌘ K</kbd></label>
            </div>
            {loadError && <div className="live-error" role="alert"><ShieldCheck size={18} /><div><strong>Não foi possível carregar os associados.</strong><span>{loadError}</span><small>Verifique o acesso SELECT da tabela "associad", o schema exposto e as políticas RLS para o usuário autenticado.</small></div></div>}
            {!loadError && isLoading && <div className="live-loading"><LoaderCircle size={19} className="spinner" />Carregando dados protegidos...</div>}
            {!loadError && !isLoading && records.length > 0 && <AssociateTable associates={records} showStatus={false} recordLabel="Registro do Supabase" onEdit={(associate) => {
              if (associate.recordId) setEditingAssociateId(associate.recordId);
            }} />}
            {!loadError && !isLoading && records.length === 0 && <div className="empty-state"><Search size={24} /><strong>Nenhum associado encontrado</strong><span>{search ? "Tente outro nome." : "Não há registros visíveis para este usuário."}</span></div>}
            <div className="table-pagination"><span>{total > 0 ? `Página ${page + 1} de ${pageCount}` : "Nenhum registro"} · criação e edição</span><div><button disabled={page === 0 || isLoading} aria-label="Página anterior" onClick={() => setPage((current) => Math.max(0, current - 1))}>‹</button><button className="pagination-current">{page + 1}</button><button disabled={isLoading || page + 1 >= pageCount} aria-label="Próxima página" onClick={() => setPage((current) => current + 1)}>›</button></div></div>
            {signOutError && <p className="form-error" role="alert">{signOutError}</p>}
          </section>}
          {activePage === "dependents" && <LiveDependentsDirectory client={client} />}
          {activePage === "movements" && <LiveDebitMovementsDirectory client={client} />}
          {activePage === "reports" && <LiveMonthlyDebitReport client={client} />}
          {activePage === "associates" && editingAssociateId !== undefined && <LiveRecordEditor
            key={editingAssociateId ?? "new-associate"}
            client={client}
            table="associad"
            title={editingAssociateId === null ? "Novo associado" : "Editar associado"}
            fields={associateFields}
            recordId={editingAssociateId}
            onClose={() => setEditingAssociateId(undefined)}
            onSaved={() => {
              setEditingAssociateId(undefined);
              setRefreshVersion((current) => current + 1);
            }}
          />}
          <footer className="page-footer"><span>SCA · Sistema de Cadastro de Associados</span><span>Supabase · acesso autenticado · sem exclusões</span></footer>
        </div>
      </main>
    </div>
  );
}

function LiveDependentsDirectory({ client }: { client: SupabaseClient }) {
  const [associateSearch, setAssociateSearch] = useState("");
  const [associateQuery, setAssociateQuery] = useState("");
  const [associateMatches, setAssociateMatches] = useState<SelectedAssociate[]>([]);
  const [selectedAssociate, setSelectedAssociate] = useState<SelectedAssociate | null>(null);
  const [dependents, setDependents] = useState<DependentRecord[]>([]);
  const [dependentCount, setDependentCount] = useState(0);
  const [page, setPage] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [editingDependentId, setEditingDependentId] = useState<string | null | undefined>(undefined);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAssociateQuery(associateSearch.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [associateSearch]);

  useEffect(() => {
    if (associateQuery.length < 2) {
      setAssociateMatches([]);
      setLookupError("");
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const searchAssociates = async () => {
      setIsSearching(true);
      setLookupError("");

      try {
        const { data, error } = await client
          .from("associad")
          .select("cod_fil,mat_ass,nom_ass")
          .ilike("nom_ass", `%${associateQuery}%`)
          .order("nom_ass", { ascending: true })
          .limit(10)
          .abortSignal(controller.signal);

        if (controller.signal.aborted) return;
        if (error) {
          setAssociateMatches([]);
          setLookupError(error.message);
          return;
        }

        const matchesByKey = new Map<string, SelectedAssociate>();
        for (const row of (data ?? []).filter(isAssociateLookupRecord)) {
          const associate = {
            branch: row.cod_fil,
            membership: row.mat_ass,
            name: row.nom_ass ?? "Nome não informado",
          };
          matchesByKey.set(`${associate.branch}:${associate.membership}`, associate);
        }
        setAssociateMatches(Array.from(matchesByKey.values()));
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setAssociateMatches([]);
        setLookupError(error instanceof Error ? error.message : "Não foi possível buscar associados.");
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    };

    void searchAssociates();
    return () => controller.abort();
  }, [associateQuery, client]);

  useEffect(() => {
    if (!selectedAssociate) {
      setDependents([]);
      setDependentCount(0);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const loadDependents = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        let request = client
          .from("depen")
          .select("sca_id,cod_fil,mat_ass,seq_dep,nom_dep,codpar_dep,nasc_dep,cadas_dep,saida_dep,sex_dep", { count: "exact" })
          .order("seq_dep", { ascending: true })
          .range(page * LIVE_PAGE_SIZE, (page + 1) * LIVE_PAGE_SIZE - 1)
          .abortSignal(controller.signal);

        const keyFilter = buildAssociatePairFilter(selectedAssociate.branch, selectedAssociate.membership);
        if (keyFilter) {
          request = request.or(keyFilter);
        } else {
          request = request
            .eq("cod_fil", selectedAssociate.branch)
            .eq("mat_ass", selectedAssociate.membership);
        }

        const { data, error, count } = await request;

        if (controller.signal.aborted) return;
        if (error) {
          setDependents([]);
          setDependentCount(0);
          setErrorMessage(error.message);
          return;
        }

        const rows = (data ?? []).filter(isDependentRecord);
        setDependents(rows);
        setDependentCount(count ?? 0);
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setDependents([]);
        setDependentCount(0);
        setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar os dependentes.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadDependents();
    return () => controller.abort();
  }, [client, page, refreshVersion, selectedAssociate]);

  const selectAssociate = (associate: SelectedAssociate) => {
    setSelectedAssociate(associate);
    setAssociateSearch("");
    setAssociateQuery("");
    setAssociateMatches([]);
    setPage(0);
    setErrorMessage("");
  };

  const pageCount = Math.ceil(dependentCount / LIVE_PAGE_SIZE);

  return (
    <section className="panel directory-panel dependent-directory">
      <div className="dependent-lookup">
        <div className="dependent-lookup-heading">
          <span className="quick-action-icon quick-action-icon--green"><UsersRound size={18} /></span>
          <div><h2>Selecione o associado</h2><p>Pesquise pelo nome para consultar os dependentes vinculados.</p></div>
        </div>
        <label className="search-field dependent-search"><Search size={17} /><input value={associateSearch} onChange={(event) => {
          setAssociateSearch(event.target.value);
          setAssociateQuery("");
          setAssociateMatches([]);
          setLookupError("");
          setSelectedAssociate(null);
          setPage(0);
        }} placeholder="Digite ao menos 2 letras do nome..." aria-label="Buscar associado pelo nome" /><kbd>Nome</kbd></label>
        {isSearching && <div className="lookup-hint"><LoaderCircle size={14} className="spinner" />Buscando associados autorizados...</div>}
        {lookupError && <div className="inline-error" role="alert">Falha ao buscar associados: {lookupError}</div>}
        {!isSearching && !lookupError && associateQuery.length >= 2 && associateMatches.length === 0 && <div className="lookup-hint">Nenhum associado encontrado.</div>}
        {associateMatches.length > 0 && <div className="associate-match-list" role="listbox" aria-label="Resultados da busca de associados">
          {associateMatches.map((associate) => (
            <button className="associate-match" key={`${associate.branch}:${associate.membership}`} onClick={() => selectAssociate(associate)}>
              <span className="avatar member-avatar member-avatar--0">{initials(associate.name)}</span>
              <span className="associate-match-copy"><strong>{associate.name}</strong><small>Unidade {associate.branch || "—"} · Matrícula {associate.membership || "—"}</small></span>
              <ArrowRight size={16} />
            </button>
          ))}
        </div>}
        {selectedAssociate && <div className="selected-associate"><span className="selected-check"><Check size={14} /></span><span><strong>{selectedAssociate.name}</strong><small>Unidade {selectedAssociate.branch || "—"} · Matrícula {selectedAssociate.membership || "—"}</small></span><button className="text-button" onClick={() => {
          setSelectedAssociate(null);
          setDependents([]);
          setDependentCount(0);
          setPage(0);
        }}>Trocar</button></div>}
      </div>

      {selectedAssociate && <>
        <div className="dependent-results-heading"><div><h2>Dependentes vinculados</h2><p>{isLoading ? "Consultando registros autorizados..." : `${dependentCount.toLocaleString("pt-BR")} registros encontrados`}</p></div><div className="record-actions"><button className="button button--primary" onClick={() => setEditingDependentId(null)}><Plus size={15} />Novo dependente</button></div></div>
        {errorMessage && <div className="live-error" role="alert"><ShieldCheck size={18} /><div><strong>Não foi possível carregar os dependentes.</strong><span>{errorMessage}</span><small>Verifique o acesso SELECT à tabela "depen", o schema exposto e as políticas RLS para este usuário.</small></div></div>}
        {!errorMessage && isLoading && <div className="live-loading"><LoaderCircle size={19} className="spinner" />Carregando dados protegidos...</div>}
        {!errorMessage && !isLoading && dependents.length > 0 && <div className="table-scroll"><table className="data-table dependent-table"><thead><tr><th>UNIDADE</th><th>MATRÍCULA</th><th>SEQUÊNCIA</th><th>DEPENDENTE</th><th>PARENTESCO</th><th>NASCIMENTO</th><th>INCLUSÃO</th><th>SAÍDA</th><th>SEXO</th><th>AÇÃO</th></tr></thead><tbody>
          {dependents.map((dependent, index) => <tr key={String(dependent.sca_id)}>
            <td><span className="member-code">{dependent.cod_fil ?? "—"}</span></td>
            <td><span className="member-code">{dependent.mat_ass ?? "—"}</span></td>
            <td><span className="member-code">{dependent.seq_dep ?? "—"}</span></td>
            <td><div className="member-cell"><div className={`avatar member-avatar member-avatar--${index % 4}`}>{initials(dependent.nom_dep ?? "Dependente")}</div><span><strong>{dependent.nom_dep ?? "Nome não informado"}</strong><small>Registro do Supabase</small></span></div></td>
            <td><span className="member-code">{dependent.codpar_dep ?? "—"}</span></td>
            <td>{formatDatabaseDate(dependent.nasc_dep)}</td>
            <td>{formatDatabaseDate(dependent.cadas_dep)}</td>
            <td>{formatDatabaseDate(dependent.saida_dep)}</td>
            <td><span className="member-code">{dependent.sex_dep ?? "—"}</span></td>
            <td><button className="row-action" aria-label={`Editar ${dependent.nom_dep ?? "dependente"}`} title="Editar cadastro" onClick={() => setEditingDependentId(String(dependent.sca_id))}><Pencil size={15} /></button></td>
          </tr>)}
        </tbody></table></div>}
        {!errorMessage && !isLoading && dependents.length === 0 && <div className="empty-state"><HeartHandshake size={24} /><strong>Nenhum dependente encontrado</strong><span>Não há dependentes visíveis vinculados a este associado.</span></div>}
        <div className="table-pagination"><span>{dependentCount > 0 ? `Página ${page + 1} de ${pageCount}` : "Nenhum registro"} · criação e edição</span><div><button disabled={page === 0 || isLoading} aria-label="Página anterior" onClick={() => setPage((current) => Math.max(0, current - 1))}>‹</button><button className="pagination-current">{page + 1}</button><button disabled={isLoading || page + 1 >= pageCount} aria-label="Próxima página" onClick={() => setPage((current) => current + 1)}>›</button></div></div>
      </>}
      {selectedAssociate && editingDependentId !== undefined && <LiveRecordEditor
        key={editingDependentId ?? "new-dependent"}
        client={client}
        table="depen"
        title={editingDependentId === null ? "Novo dependente" : "Editar dependente"}
        fields={dependentFields}
        recordId={editingDependentId}
        defaults={editingDependentId === null ? linkedRecordDefaults(selectedAssociate, 2, 5) : undefined}
        onClose={() => setEditingDependentId(undefined)}
        onSaved={() => {
          setEditingDependentId(undefined);
          setRefreshVersion((current) => current + 1);
        }}
      />}
    </section>
  );
}

function LiveDebitMovementsDirectory({ client }: { client: SupabaseClient }) {
  const [associateSearch, setAssociateSearch] = useState("");
  const [associateQuery, setAssociateQuery] = useState("");
  const [associateMatches, setAssociateMatches] = useState<SelectedAssociate[]>([]);
  const [selectedAssociate, setSelectedAssociate] = useState<SelectedAssociate | null>(null);
  const [movements, setMovements] = useState<DebitMovementRecord[]>([]);
  const [movementCount, setMovementCount] = useState(0);
  const [page, setPage] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [editingMovementId, setEditingMovementId] = useState<string | null | undefined>(undefined);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAssociateQuery(associateSearch.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [associateSearch]);

  useEffect(() => {
    if (associateQuery.length < 2) {
      setAssociateMatches([]);
      setLookupError("");
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const searchAssociates = async () => {
      setIsSearching(true);
      setLookupError("");

      try {
        const { data, error } = await client
          .from("associad")
          .select("cod_fil,mat_ass,nom_ass")
          .ilike("nom_ass", `%${associateQuery}%`)
          .order("nom_ass", { ascending: true })
          .limit(10)
          .abortSignal(controller.signal);

        if (controller.signal.aborted) return;
        if (error) {
          setAssociateMatches([]);
          setLookupError(error.message);
          return;
        }

        const matchesByKey = new Map<string, SelectedAssociate>();
        for (const row of (data ?? []).filter(isAssociateLookupRecord)) {
          const associate = {
            branch: row.cod_fil,
            membership: row.mat_ass,
            name: row.nom_ass ?? "Nome não informado",
          };
          matchesByKey.set(`${associate.branch}:${associate.membership}`, associate);
        }
        setAssociateMatches(Array.from(matchesByKey.values()));
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setAssociateMatches([]);
        setLookupError(error instanceof Error ? error.message : "Não foi possível buscar associados.");
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    };

    void searchAssociates();
    return () => controller.abort();
  }, [associateQuery, client]);

  useEffect(() => {
    if (!selectedAssociate) {
      setMovements([]);
      setMovementCount(0);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const loadMovements = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        let request = client
          .from("movdeb")
          .select("sca_id,cod_fil,dat_deb,mat_ass,doc_deb,cod_emp,tip_deb,hist_deb,vlr_deb,flag_deb,ref_deb", { count: "exact" })
          .order("dat_deb", { ascending: false, nullsFirst: false })
          .order("doc_deb", { ascending: true })
          .range(page * LIVE_PAGE_SIZE, (page + 1) * LIVE_PAGE_SIZE - 1)
          .abortSignal(controller.signal);

        const keyFilter = buildAssociatePairFilter(selectedAssociate.branch, selectedAssociate.membership);
        if (keyFilter) {
          request = request.or(keyFilter);
        } else {
          request = request
            .eq("cod_fil", selectedAssociate.branch)
            .eq("mat_ass", selectedAssociate.membership);
        }

        const { data, error, count } = await request;
        if (controller.signal.aborted) return;
        if (error) {
          setMovements([]);
          setMovementCount(0);
          setErrorMessage(error.message);
          return;
        }

        const rows = (data ?? []).filter(isDebitMovementRecord);
        setMovements(rows);
        setMovementCount(count ?? 0);
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setMovements([]);
        setMovementCount(0);
        setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar as movimentações.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadMovements();
    return () => controller.abort();
  }, [client, page, refreshVersion, selectedAssociate]);

  const selectAssociate = (associate: SelectedAssociate) => {
    setSelectedAssociate(associate);
    setAssociateSearch("");
    setAssociateQuery("");
    setAssociateMatches([]);
    setPage(0);
    setErrorMessage("");
  };

  const pageCount = Math.ceil(movementCount / LIVE_PAGE_SIZE);

  return (
    <section className="panel directory-panel dependent-directory">
      <div className="dependent-lookup">
        <div className="dependent-lookup-heading">
          <span className="quick-action-icon quick-action-icon--green"><WalletCards size={18} /></span>
          <div><h2>Débitos e cobranças</h2><p>Pesquise o associado para consultar movimentações financeiras em ordem de data.</p></div>
        </div>
        <label className="search-field dependent-search"><Search size={17} /><input value={associateSearch} onChange={(event) => {
          setAssociateSearch(event.target.value);
          setAssociateQuery("");
          setAssociateMatches([]);
          setLookupError("");
          setSelectedAssociate(null);
          setPage(0);
        }} placeholder="Digite ao menos 2 letras do nome..." aria-label="Buscar associado para movimentações" /><kbd>Nome</kbd></label>
        {isSearching && <div className="lookup-hint"><LoaderCircle size={14} className="spinner" />Buscando associados autorizados...</div>}
        {lookupError && <div className="inline-error" role="alert">Falha ao buscar associados: {lookupError}</div>}
        {!isSearching && !lookupError && associateQuery.length >= 2 && associateMatches.length === 0 && <div className="lookup-hint">Nenhum associado encontrado.</div>}
        {associateMatches.length > 0 && <div className="associate-match-list" role="listbox" aria-label="Resultados da busca de associados">
          {associateMatches.map((associate) => (
            <button className="associate-match" key={`${associate.branch}:${associate.membership}`} onClick={() => selectAssociate(associate)}>
              <span className="avatar member-avatar member-avatar--0">{initials(associate.name)}</span>
              <span className="associate-match-copy"><strong>{associate.name}</strong><small>Unidade {associate.branch || "—"} · Matrícula {associate.membership || "—"}</small></span>
              <ArrowRight size={16} />
            </button>
          ))}
        </div>}
        {selectedAssociate && <div className="selected-associate"><span className="selected-check"><Check size={14} /></span><span><strong>{selectedAssociate.name}</strong><small>Unidade {selectedAssociate.branch || "—"} · Matrícula {selectedAssociate.membership || "—"}</small></span><button className="text-button" onClick={() => {
          setSelectedAssociate(null);
          setMovements([]);
          setMovementCount(0);
          setPage(0);
        }}>Trocar</button></div>}
      </div>

      {selectedAssociate && <>
        <div className="dependent-results-heading"><div><h2>Movimentações financeiras</h2><p>{isLoading ? "Consultando registros autorizados..." : `${movementCount.toLocaleString("pt-BR")} registros encontrados`}</p></div><div className="record-actions"><button className="button button--primary" onClick={() => setEditingMovementId(null)}><Plus size={15} />Novo débito</button></div></div>
        {errorMessage && <div className="live-error" role="alert"><ShieldCheck size={18} /><div><strong>Não foi possível carregar os débitos.</strong><span>{errorMessage}</span><small>Verifique o acesso SELECT à tabela "movdeb", o schema exposto e as políticas RLS para este usuário.</small></div></div>}
        {!errorMessage && isLoading && <div className="live-loading"><LoaderCircle size={19} className="spinner" />Carregando dados protegidos...</div>}
        {!errorMessage && !isLoading && movements.length > 0 && <div className="table-scroll"><table className="data-table movement-table"><thead><tr><th>UNIDADE</th><th>DATA</th><th>MATRÍCULA</th><th>DOCUMENTO</th><th>EMPRESA</th><th>TIPO</th><th>HISTÓRICO</th><th>VALOR</th><th>INDICADOR</th><th>REFERÊNCIA</th><th>AÇÃO</th></tr></thead><tbody>
          {movements.map((movement) => <tr key={String(movement.sca_id)}>
            <td><span className="member-code">{movement.cod_fil ?? "—"}</span></td>
            <td>{formatDatabaseDate(movement.dat_deb)}</td>
            <td><span className="member-code">{movement.mat_ass ?? "—"}</span></td>
            <td><span className="member-code">{movement.doc_deb ?? "—"}</span></td>
            <td><span className="member-code">{movement.cod_emp ?? "—"}</span></td>
            <td><span className="member-code">{movement.tip_deb ?? "—"}</span></td>
            <td className="movement-history">{movement.hist_deb ?? "—"}</td>
            <td className="movement-amount">{formatDebitAmount(movement.vlr_deb)}</td>
            <td><span className="member-code">{movement.flag_deb ?? "—"}</span></td>
            <td><span className="member-code">{movement.ref_deb ?? "—"}</span></td>
            <td><button className="row-action" aria-label={`Editar débito ${movement.doc_deb ?? ""}`} title="Editar débito" onClick={() => setEditingMovementId(String(movement.sca_id))}><Pencil size={15} /></button></td>
          </tr>)}
        </tbody></table></div>}
        {!errorMessage && !isLoading && movements.length === 0 && <div className="empty-state"><WalletCards size={24} /><strong>Nenhum débito visível</strong><span>Não há débitos autorizados vinculados a este associado.</span></div>}
        <div className="table-pagination"><span>{movementCount > 0 ? `Página ${page + 1} de ${pageCount}` : "Nenhum registro"} · criação e edição</span><div><button disabled={page === 0 || isLoading} aria-label="Página anterior" onClick={() => setPage((current) => Math.max(0, current - 1))}>‹</button><button className="pagination-current">{page + 1}</button><button disabled={isLoading || page + 1 >= pageCount} aria-label="Próxima página" onClick={() => setPage((current) => current + 1)}>›</button></div></div>
      </>}
      {selectedAssociate && editingMovementId !== undefined && <LiveRecordEditor
        key={editingMovementId ?? "new-movement"}
        client={client}
        table="movdeb"
        title={editingMovementId === null ? "Novo débito" : "Editar débito"}
        fields={debitFields}
        recordId={editingMovementId}
        defaults={editingMovementId === null ? linkedRecordDefaults(selectedAssociate, 2, 5) : undefined}
        onClose={() => setEditingMovementId(undefined)}
        onSaved={() => {
          setEditingMovementId(undefined);
          setRefreshVersion((current) => current + 1);
        }}
      />}
    </section>
  );
}

function LiveRecordEditor({ client, table, title, fields, recordId, defaults, onClose, onSaved }: {
  client: SupabaseClient;
  table: "associad" | "depen" | "movdeb";
  title: string;
  fields: typeof associateFields;
  recordId: string | null;
  defaults?: Record<string, unknown>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [record, setRecord] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(recordId !== null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (recordId === null) {
      setRecord(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const loadRecord = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const { data, error } = await client
          .from(table)
          .select(`sca_id,${recordFieldNames(fields)}`)
          .eq("sca_id", recordId)
          .abortSignal(controller.signal)
          .single();
        if (controller.signal.aborted) return;
        if (error) {
          setLoadError(error.message);
          return;
        }
        if (typeof data !== "object" || data === null) {
          setLoadError("O registro selecionado não foi encontrado.");
          return;
        }
        setRecord(data);
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setLoadError(error instanceof Error ? error.message : "Não foi possível carregar o cadastro.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadRecord();
    return () => controller.abort();
  }, [client, fields, recordId, table]);

  const saveRecord = async (values: Record<string, unknown>) => {
    const result = recordId === null
      ? await client.from(table).insert(values).select("sca_id").single()
      : await client.from(table).update(values).eq("sca_id", recordId).select("sca_id").single();
    if (result.error) throw new Error(result.error.message);
    onSaved();
  };

  if (isLoading) {
    return <div className="modal-backdrop"><section className="modal record-editor-loading" role="dialog" aria-modal="true" aria-label={title}><LoaderCircle size={18} className="spinner" />Carregando todos os campos do DDL...</section></div>;
  }
  if (loadError) {
    return <div className="modal-backdrop"><section className="modal record-editor-loading" role="alertdialog" aria-modal="true" aria-label={title}><strong>Não foi possível abrir o cadastro.</strong><span>{loadError}</span><small>Confirme que a migration de gravação foi executada no Supabase e que o usuário autenticado tem acesso.</small><button className="button button--secondary" onClick={onClose}>Fechar</button></section></div>;
  }

  return <RecordEditor title={title} fields={fields} record={record} defaults={defaults} onClose={onClose} onSave={saveRecord} />;
}

function linkedRecordDefaults(associate: SelectedAssociate, branchWidth: number, membershipWidth: number) {
  const normalizeCode = (value: string, width: number) => {
    if (!/^\d+$/.test(value)) return value;
    const normalized = value.replace(/^0+(?=\d)/, "");
    return normalized.length <= width ? normalized.padStart(width, "0") : value;
  };
  return {
    cod_fil: normalizeCode(associate.branch, branchWidth),
    mat_ass: normalizeCode(associate.membership, membershipWidth),
  };
}

function LiveMonthlyDebitReport({ client }: { client: SupabaseClient }) {
  const defaultPeriod = getDefaultReportPeriod();
  const [startDate, setStartDate] = useState(defaultPeriod.startDate);
  const [endDate, setEndDate] = useState(defaultPeriod.endDate);
  const [appliedPeriod, setAppliedPeriod] = useState(defaultPeriod);
  const [summary, setSummary] = useState<MonthlyDebitSummaryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadSummary = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const { data, error } = await client
          .rpc("monthly_debit_summary", {
            p_start_date: appliedPeriod.startDate,
            p_end_date: appliedPeriod.endDate,
          })
          .abortSignal(controller.signal);

        if (controller.signal.aborted) return;
        if (error) {
          setSummary([]);
          setErrorMessage(error.message);
          return;
        }

        if (!Array.isArray(data) || !data.every(isMonthlyDebitSummaryRecord)) {
          setSummary([]);
          setErrorMessage("A função do relatório retornou dados em formato inesperado.");
          return;
        }

        setSummary(data);
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setSummary([]);
        setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar o relatório.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadSummary();
    return () => controller.abort();
  }, [appliedPeriod, client]);

  const submitPeriod = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationMessage("");

    if (!startDate || !endDate) {
      setValidationMessage("Informe as duas datas do período.");
      return;
    }

    if (startDate > endDate) {
      setValidationMessage("A data inicial deve ser anterior ou igual à data final.");
      return;
    }

    setAppliedPeriod({ startDate, endDate });
  };

  const totals = summary.reduce((result, month) => ({
    count: result.count + Number(month.movement_count),
    amount: result.amount + Number(month.total_amount),
  }), { count: 0, amount: 0 });

  return (
    <div className="monthly-report">
      <div className="report-intro"><div className="report-intro-icon"><ChartNoAxesCombined size={22} /></div><div><strong>Resumo mensal de débitos</strong><p>Totais agrupados no banco; nenhuma linha financeira individual é carregada.</p></div></div>
      <form className="report-filter-bar" onSubmit={submitPeriod}>
        <label className="report-filter-field">Data inicial<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></label>
        <label className="report-filter-field">Data final<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></label>
        <button type="submit" className="button button--primary" disabled={isLoading}><Filter size={15} />Aplicar período</button>
      </form>
      {validationMessage && <p className="form-error report-validation" role="alert">{validationMessage}</p>}

      {errorMessage && <div className="live-error" role="alert"><ShieldCheck size={18} /><div><strong>Não foi possível carregar o relatório.</strong><span>{errorMessage}</span><small>Confirme a função "monthly_debit_summary", seu acesso EXECUTE e as permissões SELECT/RLS da tabela "movdeb".</small></div></div>}
      {!errorMessage && isLoading && <div className="live-loading"><LoaderCircle size={19} className="spinner" />Calculando resumo protegido...</div>}
      {!errorMessage && !isLoading && <>
        <section className="report-summary-grid" aria-label="Totais do período">
          <article className="panel report-summary-card"><span>LANÇAMENTOS</span><strong>{totals.count.toLocaleString("pt-BR")}</strong><small>no período selecionado</small></article>
          <article className="panel report-summary-card"><span>VALOR TOTAL</span><strong>{formatDebitAmount(totals.amount)}</strong><small>somatório dos débitos visíveis</small></article>
        </section>
        <section className="panel monthly-report-table">
          <div className="report-table-heading"><div><h2>Totais por mês</h2><p>{formatDatabaseDate(appliedPeriod.startDate)} a {formatDatabaseDate(appliedPeriod.endDate)}</p></div></div>
          {summary.length > 0 ? <div className="table-scroll"><table className="data-table"><thead><tr><th>MÊS</th><th>LANÇAMENTOS</th><th>VALOR TOTAL</th></tr></thead><tbody>
            {summary.map((month) => <tr key={month.month_start}>
              <td className="report-month">{formatDatabaseMonth(month.month_start)}</td>
              <td>{Number(month.movement_count).toLocaleString("pt-BR")}</td>
              <td className="movement-amount">{formatDebitAmount(month.total_amount)}</td>
            </tr>)}
          </tbody></table></div> : <div className="empty-state"><ChartNoAxesCombined size={24} /><strong>Nenhum débito no período</strong><span>Não há débitos autorizados dentro das datas selecionadas.</span></div>}
        </section>
      </>}
    </div>
  );
}

function getDefaultReportPeriod() {
  const today = new Date();
  const endDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return { startDate: `${today.getFullYear()}-01-01`, endDate };
}

function formatDatabaseMonth(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${value}T00:00:00Z`));
}

function isAssociateLookupRecord(value: unknown): value is AssociateLookupRecord {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return typeof row.cod_fil === "string"
    && typeof row.mat_ass === "string"
    && (row.nom_ass === null || typeof row.nom_ass === "string");
}

function isMonthlyDebitSummaryRecord(value: unknown): value is MonthlyDebitSummaryRecord {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return typeof row.month_start === "string"
    && (typeof row.movement_count === "number" || typeof row.movement_count === "string")
    && Number.isFinite(Number(row.movement_count))
    && (typeof row.total_amount === "number" || typeof row.total_amount === "string")
    && Number.isFinite(Number(row.total_amount));
}

function buildAssociatePairFilter(branch: string, membership: string) {
  if (!/^\d+$/.test(branch) || !/^\d+$/.test(membership)) return null;

  const branchVariants = numericCodeVariants(branch, 3);
  const membershipVariants = numericCodeVariants(membership, 5);

  return branchVariants
    .flatMap((branchVariant) => membershipVariants.map(
      (membershipVariant) => `and(cod_fil.eq.${branchVariant},mat_ass.eq.${membershipVariant})`,
    ))
    .join(",");
}

function numericCodeVariants(value: string, maxWidth: number) {
  const normalized = value.replace(/^0+(?=\d)/, "");
  const variants = new Set([value, normalized]);

  for (let width = 1; width <= maxWidth; width += 1) {
    variants.add(normalized.padStart(width, "0"));
  }

  return Array.from(variants);
}

function isDependentRecord(value: unknown): value is DependentRecord {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  const validId = typeof row.sca_id === "number" || typeof row.sca_id === "string";
  return validId && ["cod_fil", "mat_ass", "seq_dep", "nom_dep", "codpar_dep", "nasc_dep", "cadas_dep", "saida_dep", "sex_dep"]
    .every((field) => row[field] === null || typeof row[field] === "string");
}

function isDebitMovementRecord(value: unknown): value is DebitMovementRecord {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  const validId = typeof row.sca_id === "number" || typeof row.sca_id === "string";
  const textFieldsAreValid = ["cod_fil", "dat_deb", "mat_ass", "doc_deb", "cod_emp", "tip_deb", "hist_deb", "flag_deb", "ref_deb"]
    .every((field) => row[field] === null || typeof row[field] === "string");
  return validId && textFieldsAreValid
    && (row.vlr_deb === null || typeof row.vlr_deb === "number" || typeof row.vlr_deb === "string");
}

function formatDebitAmount(value: number | string | null) {
  if (value === null) return "—";
  const normalized = typeof value === "string" ? value.trim() : value;
  if (normalized === "") return "—";
  const amount = typeof normalized === "number" ? normalized : Number(normalized);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount);
}

function isAssociateRecord(value: unknown): value is AssociateRecord {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  const validId = typeof row.sca_id === "number" || typeof row.sca_id === "string";
  return validId && ["cod_fil", "mat_ass", "nom_ass", "tipo_ass", "adm_ass"]
    .every((field) => row[field] === null || typeof row[field] === "string");
}

function toAssociate(row: AssociateRecord): Associate {
  return {
    recordKey: String(row.sca_id),
    recordId: String(row.sca_id),
    id: row.mat_ass ?? "—",
    name: row.nom_ass ?? "Nome não informado",
    branch: row.cod_fil ?? "—",
    category: row.tipo_ass ?? "—",
    since: formatDatabaseDate(row.adm_ass),
  };
}

function formatDatabaseDate(value: string | null) {
  if (!value) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

export default App;
