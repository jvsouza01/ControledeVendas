import React from 'react';
import { useLeads } from '../context/LeadContext';
import {
  LayoutGrid,
  Table as TableIcon,
  BarChart3,
  Plus,
  FileSpreadsheet,
  Download,
  RotateCcw,
  Search,
  Filter,
  Cloud,
  HardDrive,
  Zap,
  Target,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { InstagramCaptureModal } from './InstagramCaptureModal';
import { DiscoveryHubModal } from './DiscoveryHubModal';
import { getTodayString } from '../utils/dateUtils';

export const Header: React.FC = () => {
  const [isCaptureOpen, setIsCaptureOpen] = React.useState(false);
  const [isDiscoveryOpen, setIsDiscoveryOpen] = React.useState(false);
  const [quickInsta, setQuickInsta] = React.useState('');

  const {
    viewMode,
    setViewMode,
    filters,
    setFilters,
    setIsModalOpen,
    setEditingLead,
    setIsImportModalOpen,
    exportToExcel,
    resetToDefaultData,
    nichosDisponiveis,
    leads,
    isCloudSynced,
    addLead,
  } = useLeads();

  // Guardrail Anti-Ban: Conta contatos realizados hoje (Meta diária: 10 contatos)
  const todayStr = getTodayString();
  const contatadosHoje = leads.filter(
    (l) => l.data1Contato === todayStr || l.data2Contato === todayStr
  ).length;
  const limiteSeguro = 10;

  const handleHeaderCapture = (e: React.FormEvent) => {
    e.preventDefault();
    let clean = quickInsta.trim();
    if (!clean) return;
    clean = clean.replace(/https?:\/\/(www\.)?instagram\.com\//i, '');
    clean = clean.split('/')[0].split('?')[0].replace('@', '');
    if (!clean) return;

    const formattedName = clean
      .replace(/[._]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    addLead({
      nome: formattedName,
      instagram: clean,
      nicho: 'Mentoria de Concursos',
      comoEncontrei: 'Instagram Outbound',
      status: 'nao_contatado',
      data1Contato: '',
      respondeu: false,
      data2Contato: '',
      dataFollowUp: '',
      tentativasFollowUp: 0,
      dataReuniao: '',
      reuniaoRealizada: false,
      prioridade: 'media',
      proximoPasso: 'Enviar Direct de apresentação da Trajetória (Playbook)',
      observacoes: `Lead capturado via Instagram (@${clean}).`,
      valorProposta: 0,
    });

    setQuickInsta('');
  };

  const handleOpenAddModal = () => {
    setEditingLead(null);
    setIsModalOpen(true);
  };

  return (
    <header className="bg-white/80 border-b border-slate-200/80 sticky top-0 z-30 backdrop-blur-md shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <InstagramIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-semibold text-sm text-slate-900 tracking-tight">
                    Prospecção & Vendas
                  </h1>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium border flex items-center gap-1 ${
                      isCloudSynced
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                    title={isCloudSynced ? 'Sincronizado na Nuvem Supabase' : 'Modo Backup Local (LocalStorage)'}
                  >
                    {isCloudSynced ? <Cloud className="w-3 h-3 text-emerald-600" /> : <HardDrive className="w-3 h-3 text-slate-400" />}
                    {isCloudSynced ? 'Nuvem Realtime' : 'Modo Local'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {leads.length} prospects cadastrados
                </p>
              </div>
            </div>

            <div className="flex lg:hidden bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('today')}
                className={`p-1.5 rounded-md text-xs ${viewMode === 'today' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500'}`}
                title="Hoje"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-1.5 rounded-md text-xs ${viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500'}`}
                title="Pipeline"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md text-xs ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500'}`}
                title="Tabela"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('dashboard')}
                className={`p-1.5 rounded-md text-xs ${viewMode === 'dashboard' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500'}`}
                title="Dashboard"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nome, @instagram, notas..."
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                className="w-full bg-slate-100/70 border border-slate-200/80 focus:border-slate-400 focus:bg-white rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
              />
            </div>

            <div className="relative">
              <select
                value={filters.nicho}
                onChange={(e) => setFilters((prev) => ({ ...prev, nicho: e.target.value }))}
                className="bg-slate-100/70 border border-slate-200/80 focus:border-slate-400 focus:bg-white rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none transition-all appearance-none pr-8 cursor-pointer"
              >
                <option value="todos">Todos os Nichos</option>
                {nichosDisponiveis.map((nicho) => (
                  <option key={nicho} value={nicho}>
                    {nicho}
                  </option>
                ))}
              </select>
              <Filter className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <select
              value={filters.prioridade}
              onChange={(e) => setFilters((prev) => ({ ...prev, prioridade: e.target.value }))}
              className="bg-slate-100/70 border border-slate-200/80 focus:border-slate-400 focus:bg-white rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none transition-all cursor-pointer"
            >
              <option value="todas">Prioridade: Todas</option>
              <option value="alta">Alta</option>
              <option value="media">Média</option>
              <option value="baixa">Baixa</option>
            </select>

            <select
              value={filters.balde || 'todos'}
              onChange={(e) => setFilters((prev) => ({ ...prev, balde: e.target.value }))}
              className="bg-slate-100/70 border border-slate-200/80 focus:border-slate-400 focus:bg-white rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none transition-all cursor-pointer"
            >
              <option value="todos">Balde: Todos</option>
              <option value="balde_1">Balde 1 (Sem Plataforma)</option>
              <option value="balde_2">Balde 2 (Tutori / Plataforma)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex bg-slate-100/80 p-1 rounded-lg border border-slate-200/80">
              <button
                onClick={() => setViewMode('today')}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'today'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Hoje
              </button>

              <button
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Pipeline
              </button>

              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                Tabela
              </button>

              <button
                onClick={() => setViewMode('dashboard')}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'dashboard'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Métricas
              </button>
            </div>

            {/* Guardrail Anti-Ban Discreto: Meta diária de 10 contatos */}
            <div
              className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
                contatadosHoje >= limiteSeguro
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : contatadosHoje >= 8
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
              title="Meta Diária de Prospecção (meta: 10/dia em 2 baldes)"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Hoje: {contatadosHoje}/{limiteSeguro}</span>
            </div>

            <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                title="Importar Excel / CSV"
              >
                <FileSpreadsheet className="w-4 h-4" />
              </button>
              <button
                onClick={exportToExcel}
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                title="Baixar Excel"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={resetToDefaultData}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Restaurar Dados Padrão (ATENÇÃO: Requer confirmação)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Botão de Destaque Radar de Leads & Frutas Baixas */}
            <button
              onClick={() => setIsDiscoveryOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95 flex-shrink-0"
              title="Abrir Central de Dorks e Mineração de Frutas Baixas (Kiwify, Hotmart, Meta Ads)"
            >
              <Target className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Radar de Leads</span>
            </button>

            {/* Campo de Captura Direta por Link / Handle */}
            <form onSubmit={handleHeaderCapture} className="flex items-center gap-1.5 bg-amber-50/70 border border-amber-200/80 p-1 rounded-lg">
              <div className="relative">
                <InstagramIcon className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cole @insta ou link..."
                  value={quickInsta}
                  onChange={(e) => setQuickInsta(e.target.value)}
                  className="w-32 sm:w-40 bg-white border border-amber-200/80 focus:border-amber-400 rounded-md pl-8 pr-2 py-1 text-xs text-slate-900 placeholder-slate-400 outline-none transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={!quickInsta.trim()}
                className="bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 font-bold px-2.5 py-1 rounded-md text-xs flex items-center gap-1 transition-all flex-shrink-0 border border-amber-400"
                title="Capturar Lead do Instagram diretamente para a coluna Não Contatado"
              >
                <Zap className="w-3.5 h-3.5 fill-current text-slate-950" />
                <span>+ Capturar</span>
              </button>
            </form>

            <button
              onClick={() => setIsCaptureOpen(true)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-xs flex items-center gap-1 transition-all border border-slate-200"
              title="Ajuda / Botão 1-Clique na Barra de Favoritos (Bookmarklet)"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-current" />
              <span className="hidden xl:inline">Ajuda 1-Clique</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95 flex-shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Novo Lead</span>
            </button>
          </div>

        </div>
      </div>

      <InstagramCaptureModal isOpen={isCaptureOpen} onClose={() => setIsCaptureOpen(false)} />
      <DiscoveryHubModal isOpen={isDiscoveryOpen} onClose={() => setIsDiscoveryOpen(false)} />
    </header>
  );
};
