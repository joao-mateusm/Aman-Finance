import { UserProfile } from './userProfile';

export type AlertType = 'warning' | 'info' | 'success' | 'danger';

export interface SmartAlert {
  id: string;
  type: AlertType;
  emoji: string;
  title: string;
  body: string;
  ctaLabel?: string;
  ctaRoute?: string;
  dismissible: boolean;
}

// Gerador de alertas baseado em comportamento
export function generateAlerts(profile: UserProfile, gastosSemana: number): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  // Alerta 1: gasto acima do esperado
  const projecaoMensal = gastosSemana * 4.3;
  if (projecaoMensal > profile.rendaMensal * 0.7) {
    alerts.push({
      id: 'overspend',
      type: 'warning',
      emoji: '⚠️',
      title: 'Ritmo de gastos alto',
      body: `No ritmo atual você vai gastar R$ ${projecaoMensal.toLocaleString('pt-BR', {maximumFractionDigits:0})} este mês — ${Math.round((projecaoMensal / profile.rendaMensal) * 100)}% da sua renda.`,
      ctaLabel: 'Ver como ajustar',
      ctaRoute: '/register-expense',
      dismissible: true,
    });
  }

  // Alerta 2: meta em risco
  const totalGastos = profile.gastos.moradia + profile.gastos.alimentacao + profile.gastos.transporte + profile.gastos.assinaturas + profile.gastos.outros;
  const poupancaPossivel = profile.rendaMensal - totalGastos;
  
  if (poupancaPossivel < 0) {
    alerts.push({
      id: 'goal-at-risk',
      type: 'danger',
      emoji: '🚨',
      title: 'Meta em risco',
      body: `Com esses gastos, você não conseguirá poupar para o seu objetivo.`,
      ctaLabel: 'Ver desafios de economia',
      ctaRoute: '/challenges',
      dismissible: false,
    });
  }

  // Alerta 4: lembrete de gasto fixo (dia 25+)
  const hoje = new Date().getDate();
  if (hoje >= 24) {
    alerts.push({
      id: 'fixed-reminder',
      type: 'info',
      emoji: '📅',
      title: 'Contas do mês chegando',
      body: `Seus gastos fixos de R$ ${totalGastos.toLocaleString('pt-BR')} vencem em breve. Já separou?`,
      dismissible: true,
    });
  }

  return alerts;
}
