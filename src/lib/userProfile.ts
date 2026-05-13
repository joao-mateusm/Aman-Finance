export type FaixaEtaria = 'gen-z' | 'millennial' | 'gen-x' | 'boomer';
export type NivelFinanceiro = 'iniciante' | 'intermediario' | 'avancado';

export interface MetaFinanceira {
  id: string;
  titulo: string;
  valorObjetivo: number;
  prazoMeses: number;
  isPrincipal: boolean;
  valorAtual?: number;
}

export interface UserProfile {
  // Etapa 1
  nome: string;
  idade: number;
  faixaEtaria: FaixaEtaria;
  
  // Etapa 2
  rendaMensal: number;
  vinculoTrabalhista: 'clt' | 'pj' | 'autonomo' | 'desempregado' | '';
  beneficios: {
    valeAlimentacao: number;
    valeRefeicao: number;
    valeTransporte: number;
  };
  
  // Etapa 3
  gastos: {
    moradia: number;
    alimentacao: number;
    transporte: number;
    assinaturas: number;
    outros: number;
  };
  
  // Etapa 4
  dividas: {
    cartaoCredito: number;
    emprestimos: number;
    parcelamentos: number;
  };
  
  // Etapa 5
  reservaFinanceira: number;
  
  // Etapa 6
  objetivoFinanceiro: string;
  valorObjetivo: number;
  metas?: MetaFinanceira[]; // Suporte a múltiplas metas


  // Gamification & Habits
  gamification?: {
    xp: number;
    level: number;
    streak: number;
    lastActiveDate: string;
    activeChallenges: string[]; // IDs of accepted challenges
    completedChallenges: string[]; // IDs of completed challenges
    challengeProgress?: Record<string, {
      currentStage: number;
      totalStages: number;
      lastUpdate: string;
      acceptedAt: string;
      logs?: Array<{
        date: string;
        level: 'success' | 'almost' | 'fail';
      }>;
    }>;
  };

  // Internal state
  faturaDetalhada?: {
    alimentacao: number;
    transporte: number;
    moradia: number;
    assinaturas: number;
    outros: number;
    saude?: number;
    educacao?: number;
    viagens?: number;
    comprasOnline?: number;
    lazer?: number;
  };
  historicoMeses?: Record<string, {
    faturaDetalhada: {
      alimentacao: number;
      transporte: number;
      moradia: number;
      assinaturas: number;
      outros: number;
      saude?: number;
      educacao?: number;
      viagens?: number;
      comprasOnline?: number;
      lazer?: number;
    },
    transacoes?: {
      data: string;
      descricao: string;
      valor: number;
      categoria: string;
    }[]
  }>;
  onboardingCompleted: boolean;
  diagnosticoGerado: boolean;
  scoreSaude: number;
  scoreAnterior?: number;
  nivelFinanceiro: NivelFinanceiro;
  historicoEventos: { id: string; tipo: 'score' | 'desafio' | 'meta'; mensagem: string; data: string }[];
}

export const defaultProfile: UserProfile = {
  nome: '',
  idade: 0,
  faixaEtaria: 'gen-z',
  rendaMensal: 0,
  vinculoTrabalhista: '',
  beneficios: {
    valeAlimentacao: 0,
    valeRefeicao: 0,
    valeTransporte: 0
  },
  gastos: {
    moradia: 0,
    alimentacao: 0,
    transporte: 0,
    assinaturas: 0,
    outros: 0
  },
  dividas: {
    cartaoCredito: 0,
    emprestimos: 0,
    parcelamentos: 0
  },
  reservaFinanceira: 0,
  objetivoFinanceiro: '',
  valorObjetivo: 0,
  gamification: {
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: '',
    activeChallenges: [],
    completedChallenges: []
  },
  onboardingCompleted: false,
  diagnosticoGerado: false,
  scoreSaude: 0,
  nivelFinanceiro: 'iniciante',
  historicoEventos: []
};
