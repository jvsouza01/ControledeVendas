import React, { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Inbox,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import type { Lead } from '../types/lead';
import { addDaysToDate, formatDateBR, formatDaysAgoText, getTodayString } from '../utils/dateUtils';
import { selectDailyQueue, splitFollowUps } from '../utils/leadUtils';
import { InstagramIcon } from './InstagramIcon';

type QueueTab = 'new' | 'recent_followups' | 'stale_followups';

const DAILY_GOAL = 10;

export const TodayQueueView: React.FC = () => {
  const { leads, contatadosHoje, updateLead, setSelectedLead } = useLeads();
  const [activeTab, setActiveTab] = useState<QueueTab>('new');
  const [includeLegacy, setIncludeLegacy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dailyQueue = useMemo(
    () => selectDailyQueue(leads, DAILY_GOAL, includeLegacy),
    [leads, includeLegacy]
  );

  const { recent: recentFollowUps, stale: staleFollowUps } = useMemo(
    () => splitFollowUps(leads, 15),
    [leads]
  );

  const progressPct = Math.min(100, Math.round((contatadosHoje / DAILY_GOAL) * 100));

  const getCleanHandle = (instagram?: string) =>
    (instagram || '').replace('@', '').trim();

  const handleCopyMessage = (e: React.MouseEvent, lead: Lead) => {
    e.stopPropagation();
    if (!lead.mensagemSugerida) return;
    navigator.clipboard.writeText(lead.mensagemSugerida);
    setCopiedId(lead.id);
    setTimeout(() => {
      setCopiedId((current) => (current === lead.id ? null : current));
    }, 2000);
  };

  const handleMarkSent = (lead: Lead) => {
    const today = getTodayString();
    updateLead(lead.id, {
      status: 'contatado_aguardando',
      data1Contato: today,
      dataFollowUp: addDaysToDate(3),
      proximoPasso: 'Fazer 1º Follow-up no Direct/WhatsApp',
    });
  };

  const handleArchive = (lead: Lead) => {
    updateLead(lead.id, { status: 'arquivado' });
  };

  const handleFollowUpSent = (lead: Lead) => {
    updateLead(lead.id, {
      tentativasFollowUp: (lead.tentativasFollowUp || 0) + 1,
      data2Contato: getTodayString(),
      dataFollowUp: addDaysToDate(4),
      proximoPasso: 'Aguardando resposta do Follow-up',
    });
  };

  const handleReplied = (lead: Lead) => {
    updateLead(lead.id, {
      status: 'em_conversa',
      respondeu: true,
      proximoPasso: 'Desenvolver conversa / sondar dores da plataforma',
    });
  };

  const handleReactivateFollowUp = (lead: Lead) => {
    updateLead(lead.id, {
      dataFollowUp: getTodayString(),
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Cabeçalho da Fila do Dia */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Fila de Hoje
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Meta: {DAILY_GOAL}/dia
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Foco nos leads captados pelo Bot/SDR — copie a mensagem, abra o Instagram e marque como enviado.
            </p>
          </div>

          <div className="w-full sm:w-64 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Enviados hoje:</span>
              <span className={contatadosHoje >= DAILY_GOAL ? 'text-emerald-600' : 'text-slate-900'}>
                {contatadosHoje} / {DAILY_GOAL}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  contatadosHoje >= DAILY_GOAL ? 'bg-emerald-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sub-abas */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('new')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'new'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Novos do Bot ({dailyQueue.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('recent_followups')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'recent_followups'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Follow-ups Recentes ({recentFollowUps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('stale_followups')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'stale_followups'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Esquecidos +15d ({staleFollowUps.length})</span>
          </button>
        </div>
      </section>

      {/* Conteúdo da Aba: Novos do Bot */}
      {activeTab === 'new' && (
        <section className="space-y-3">
          {dailyQueue.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Inbox className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Nenhum lead novo do Bot/SDR na fila agora
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Os leads antigos minerados ficam ocultos para não poluir sua rotina. Se quiser puxá-los para completar os 10 de hoje, clique abaixo.
              </p>
              {!includeLegacy && (
                <button
                  onClick={() => setIncludeLegacy(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Mostrar minerados antigos
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dailyQueue.map((lead) => {
                const cleanHandle = getCleanHandle(lead.instagram);
                const isCopied = copiedId === lead.id;

                return (
                  <article
                    key={lead.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      {/* Topo: Nome, @instagram e Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            className="text-left font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors truncate block max-w-full cursor-pointer"
                            title="Ver detalhes completos"
                          >
                            {lead.nome || cleanHandle || 'Lead sem nome'}
                          </button>

                          {cleanHandle && (
                            <a
                              href={`https://instagram.com/${cleanHandle}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-0.5"
                            >
                              <InstagramIcon className="w-3.5 h-3.5" />
                              <span>@{cleanHandle}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-1 flex-shrink-0">
                          {lead.balde && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                                lead.balde === 'balde_1'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-sky-50 text-sky-700 border-sky-200'
                              }`}
                            >
                              {lead.balde === 'balde_1' ? 'Balde 1' : 'Balde 2'}
                            </span>
                          )}
                          {lead.nicho && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200 max-w-[140px] truncate">
                              {lead.nicho}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Evidência / Observação curta */}
                      {lead.observacoes && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {lead.observacoes}
                        </p>
                      )}

                      {/* Mensagem sugerida do SDR */}
                      {lead.mensagemSugerida && lead.mensagemSugerida.trim().length > 0 && (
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Mensagem pronta do SDR
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleCopyMessage(e, lead)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                                isCopied
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Copiado!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copiar Mensagem</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                            {lead.mensagemSugerida}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Rodapé de ações diretas */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleMarkSent(lead)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Já Mandei (+3d)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchive(lead)}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Arquivar lead e tirar da fila"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Arquivar</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Conteúdo da Aba: Follow-ups Recentes */}
      {activeTab === 'recent_followups' && (
        <section className="space-y-3">
          {recentFollowUps.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                Nenhum follow-up recente pendente
              </p>
              <p className="text-xs text-slate-500">
                Leads com follow-up agendado para hoje ou atrasados há até 15 dias aparecem aqui.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentFollowUps.map((lead) => {
                const cleanHandle = getCleanHandle(lead.instagram);
                const followInfo = formatDaysAgoText(lead.dataFollowUp || lead.data1Contato);

                return (
                  <article
                    key={lead.id}
                    className="bg-white rounded-2xl border border-amber-200/80 p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            className="text-left font-bold text-sm text-slate-900 hover:text-indigo-600 truncate block max-w-full cursor-pointer"
                          >
                            {lead.nome || cleanHandle || 'Lead sem nome'}
                          </button>
                          {cleanHandle && (
                            <a
                              href={`https://instagram.com/${cleanHandle}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-0.5"
                            >
                              <InstagramIcon className="w-3.5 h-3.5" />
                              <span>@{cleanHandle}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 flex-shrink-0">
                          {followInfo.text} ({formatDateBR(lead.dataFollowUp)})
                        </span>
                      </div>

                      {(lead.proximoPasso || lead.observacoes) && (
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {lead.proximoPasso || lead.observacoes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleFollowUpSent(lead)}
                        className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs py-2 px-3 rounded-xl transition-colors cursor-pointer"
                      >
                        Follow (+4d)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReplied(lead)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Respondeu!</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchive(lead)}
                        className="px-2.5 py-2 rounded-xl text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Arquivar"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Conteúdo da Aba: Esquecidos +15d */}
      {activeTab === 'stale_followups' && (
        <section className="space-y-3">
          {staleFollowUps.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                Nenhum follow-up esquecido há mais de 15 dias
              </p>
              <p className="text-xs text-slate-500">
                Sua fila de follow-ups está limpa.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staleFollowUps.map((lead) => {
                const cleanHandle = getCleanHandle(lead.instagram);
                const followInfo = formatDaysAgoText(lead.dataFollowUp || lead.data1Contato);

                return (
                  <article
                    key={lead.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            className="text-left font-semibold text-sm text-slate-800 hover:text-indigo-600 truncate block max-w-full cursor-pointer"
                          >
                            {lead.nome || cleanHandle || 'Lead sem nome'}
                          </button>
                          {cleanHandle && (
                            <a
                              href={`https://instagram.com/${cleanHandle}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 mt-0.5"
                            >
                              <InstagramIcon className="w-3 h-3" />
                              <span>@{cleanHandle}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0">
                          {followInfo.text}
                        </span>
                      </div>

                      {lead.observacoes && (
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {lead.observacoes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleReactivateFollowUp(lead)}
                        className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reativar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchive(lead)}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Arquivar</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
