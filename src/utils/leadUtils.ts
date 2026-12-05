import type { Lead } from '../types/lead';
import { getDaysDifference, getFollowUpStatus } from './dateUtils';

export interface MicroMentorInfo {
  text: string;
  isSmall: boolean;
}

export function getMicroMentorBadge(lead: {
  id?: string;
  observacoes?: string;
  comoEncontrei?: string;
}): MicroMentorInfo | null {
  const combined = `${lead.observacoes || ''} ${lead.comoEncontrei || ''}`;

  // 1. Regex para extrair contagem de seguidores explícita
  // Exemplos: "👥 ~2.300 seguidores", "(2.3k seg)", "3,064 Followers", "~1.5k seg", "850 seguidores"
  const followerRegex = /(?:👥\s*)?(?:~\s*)?(\d+(?:[.,]\d+)?\s*(?:k|mil)?)\s*(?:seguidores|followers|seg\b)/i;
  const match = combined.match(followerRegex);

  if (match) {
    const rawVal = match[1].toLowerCase().replace(/\s+/g, '');
    let num = 0;
    if (rawVal.includes('k')) {
      num = parseFloat(rawVal.replace('k', '')) * 1000;
    } else if (rawVal.includes('mil')) {
      num = parseFloat(rawVal.replace('mil', '')) * 1000;
    } else {
      num = parseFloat(rawVal.replace(/\./g, '').replace(',', '.'));
    }

    const formattedText = rawVal.includes('k')
      ? rawVal
      : num >= 1000
      ? `${(num / 1000).toFixed(1).replace('.0', '')}k`
      : `${Math.round(num)}`;

    if (num <= 15000) {
      return { text: `🌱 Micro-Mentor (~${formattedText} seg)`, isSmall: true };
    } else {
      return { text: `👥 ~${formattedText} seg`, isSmall: false };
    }
  }

  // 2. Se tiver marcado Porte: Fruta Baixa explicitamente
  if (combined.includes('Porte: Fruta Baixa') || combined.includes('Fruta Baixa')) {
    return { text: '🌱 Micro-Mentor (<10k seg)', isSmall: true };
  }

  // 3. Se for lead minerado do lote de frutas baixas (fb_)
  if (lead.id?.startsWith('fb_')) {
    return { text: '🌱 Micro-Mentor (<15k seg)', isSmall: true };
  }

  return null;
}

function hasSuggestedMessage(lead: Lead): boolean {
  return Boolean(lead.mensagemSugerida && lead.mensagemSugerida.trim().length > 0);
}

export function isBotSdrLead(lead: Lead): boolean {
  return Boolean(
    lead.balde != null ||
      hasSuggestedMessage(lead) ||
      lead.id.startsWith('lead_')
  );
}

function getDailyQueueRank(lead: Lead): number {
  const hasMsg = hasSuggestedMessage(lead);
  if (lead.balde === 'balde_1' && hasMsg) return 1;
  if (lead.balde === 'balde_1') return 2;
  if (lead.balde === 'balde_2' && hasMsg) return 3;
  if (hasMsg || lead.balde === 'balde_2') return 4;
  return 5;
}

export function selectDailyQueue(
  leads: Lead[],
  limit = 10,
  includeLegacy = false
): Lead[] {
  const eligible = leads.filter((lead) => {
    if (lead.status !== 'nao_contatado') return false;
    if (!includeLegacy) {
      const isLegacy =
        lead.id.startsWith('fb_') &&
        lead.balde == null &&
        !hasSuggestedMessage(lead);
      if (isLegacy) return false;
    }
    return true;
  });

  eligible.sort((a, b) => {
    const rankDiff = getDailyQueueRank(a) - getDailyQueueRank(b);
    if (rankDiff !== 0) return rankDiff;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

  return eligible.slice(0, limit);
}

export function splitFollowUps(
  leads: Lead[],
  staleDays = 15
): { recent: Lead[]; stale: Lead[] } {
  const recent: Lead[] = [];
  const stale: Lead[] = [];

  for (const lead of leads) {
    if (lead.status !== 'contatado_aguardando' && lead.status !== 'em_conversa') {
      continue;
    }
    const fStatus = getFollowUpStatus(
      lead.dataFollowUp,
      lead.status,
      lead.data1Contato
    );
    if (fStatus !== 'hoje' && fStatus !== 'atrasado') {
      continue;
    }

    const refDate = lead.dataFollowUp || lead.data1Contato;
    const overdueDays = getDaysDifference(refDate);
    if (overdueDays !== null && overdueDays > staleDays) {
      stale.push(lead);
    } else {
      recent.push(lead);
    }
  }

  recent.sort((a, b) => (a.dataFollowUp || a.data1Contato || '').localeCompare(b.dataFollowUp || b.data1Contato || ''));
  stale.sort((a, b) => (b.dataFollowUp || b.data1Contato || '').localeCompare(a.dataFollowUp || a.data1Contato || ''));

  return { recent, stale };
}
