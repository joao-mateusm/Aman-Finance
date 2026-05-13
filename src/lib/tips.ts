import { UserProfile } from './userProfile';

interface FinancialTip {
  id: string;
  emoji: string;
  title: string;
  body: string;
  tags: ('clt' | 'pj' | 'mei' | 'genz' | 'millennial' | 'genx' | 'iniciante' | 'avancado')[];
}

export const tips: FinancialTip[] = [
  // CLT
  {
    id: 'clt-fgts',
    emoji: '🏦',
    title: 'Use o FGTS como aliado',
    body: 'CLTs têm FGTS crescendo mensalmente. Inclua esse valor na conta da sua reserva de emergência — ele já existe.',
    tags: ['clt', 'iniciante'],
  },
  {
    id: 'clt-ferias',
    emoji: '📅',
    title: 'Planeje o 13° e férias',
    body: 'Você recebe 2x por ano além do salário. Defina AGORA quanto vai guardar de cada um antes de gastar.',
    tags: ['clt', 'millennial'],
  },
  {
    id: 'clt-plr',
    emoji: '💰',
    title: 'PLR: trate como bônus, não renda',
    body: 'Se sua empresa paga PLR, não incorpore ao orçamento fixo. Use para acelerar metas pontuais.',
    tags: ['clt', 'avancado'],
  },
  // PJ
  {
    id: 'pj-reserva',
    emoji: '🛡️',
    title: 'PJ precisa de reserva maior',
    body: 'Sem FGTS ou seguro-desemprego, PJs precisam de 6–12 meses de reserva. Priorize isso antes de investir.',
    tags: ['pj', 'iniciante'],
  },
  {
    id: 'pj-pro-labore',
    emoji: '📊',
    title: 'Separe pró-labore do faturamento',
    body: 'Defina um "salário" fixo para você mesmo. O que sobrar no CNPJ é lucro — trate diferente.',
    tags: ['pj', 'millennial'],
  },
  {
    id: 'pj-impostos',
    emoji: '📑',
    title: 'Provisione impostos mensalmente',
    body: 'Separe ~15–20% do faturamento assim que entrar. Imposto surpresa é o maior inimigo do PJ.',
    tags: ['pj', 'iniciante'],
  },
  // MEI
  {
    id: 'mei-das',
    emoji: '📋',
    title: 'DAS em dia, aposentadoria garantida',
    body: 'O DAS MEI garante aposentadoria por idade e auxílio-doença. Não atrase — é o seu único benefício previdenciário.',
    tags: ['mei', 'iniciante'],
  },
  // Gen Z
  {
    id: 'genz-tempo',
    emoji: '⏱️',
    title: 'Sua maior vantagem: o tempo',
    body: 'R$ 200/mês investido aos 22 vira R$ 850.000 aos 60 (8% a.a.). Começar cedo supera qualquer valor investido depois.',
    tags: ['genz', 'iniciante'],
  },
  // Millennial
  {
    id: 'millennial-imovel',
    emoji: '🏠',
    title: 'Comprar ou alugar?',
    body: 'Millennials que compram imóvel com mais de 30% do salário comprometem 20 anos de mobilidade. Calcule antes.',
    tags: ['millennial', 'avancado'],
  },
  // Avançado (desbloqueável)
  {
    id: 'adv-diversificacao',
    emoji: '📈',
    title: 'Regra dos 3 baldes',
    body: 'Divida em: reserva (Selic), médio prazo (CDB/LCI), longo prazo (ações/FIIs). Cada balde tem função diferente.',
    tags: ['avancado'],
  },
];

// Filtra e retorna dicas relevantes para o perfil
export function getTipsForProfile(profile: UserProfile, count = 3): FinancialTip[] {
  return tips
    .sort(() => Math.random() - 0.5)
    .slice(0, count);
}
