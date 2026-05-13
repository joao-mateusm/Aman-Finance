import { FaixaEtaria, UserProfile } from './userProfile';

interface LessonExample {
  faixaEtaria: FaixaEtaria;
  contexto: string;  // exemplo concreto e culturalmente relevante
}

export interface Lesson {
  id: string;
  titulo: string;
  descricao: string;
  xp: number;
  exemplos: LessonExample[];
  isAdvanced?: boolean;
  requiredXp?: number;
  requiredLevel?: number;
}

export const lessons: Lesson[] = [
  {
    id: 'educacao-financeira',
    titulo: 'O que é educação financeira?',
    descricao: 'Conceitos básicos para começar a organizar sua vida financeira',
    xp: 60,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'Não é sobre cortar o cafezinho, é sobre saber para onde seu dinheiro vai para poder gastar sem culpa no que realmente importa.',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'Educação financeira é a diferença entre trabalhar para pagar boletos e fazer o dinheiro trabalhar para seus objetivos.',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'Organizar as finanças é o primeiro passo para garantir um futuro tranquilo e proteger seu patrimônio.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Entender suas finanças permite aproveitar a vida com segurança e planejar a sucessão patrimonial.',
      },
    ],
  },
  {
    id: 'entendendo-gastos',
    titulo: 'Entendendo seus gastos',
    descricao: 'Como categorizar e analisar para onde seu dinheiro está indo',
    xp: 80,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'Anotar os gastos do fim de semana ajuda a ver se aquele rolê valeu a pena ou se foi só dinheiro pelo ralo.',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'Separar gastos fixos (aluguel, contas) de variáveis (lazer, compras) é essencial para achar onde dá para economizar.',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'O orçamento familiar precisa de revisão constante. Pequenos ajustes mensais fazem grande diferença no ano.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Acompanhar os gastos garante que o padrão de vida esteja adequado à renda, evitando surpresas.',
      },
    ],
  },
  {
    id: 'gastos-invisiveis',
    titulo: 'Gastos invisíveis',
    descricao: 'Aqueles gastos que você não nota mas que somam muito no fim do mês',
    xp: 60,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'Pedir iFood 3x na semana parece pouco (R$ 150), mas em um ano são R$ 7.200 — mais de 10% da entrada do seu apartamento!',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'Academia que você não usa, plano de celular caro, seguro do carro parcelado — tudo somado pode passar de R$ 600/mês em compromissos que parecem pequenos.',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'Planos de saúde, seguros de vida, previdência privada antiga — revise esses contratos a cada 2 anos. Muitos têm taxas abusivas que corroem seus ganhos.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Anuidades de cartão, tarifas bancárias, seguros redundantes — instituições financeiras cobram silenciosamente. Vale revisar extrato linha por linha a cada trimestre.',
      },
    ],
  },
  {
    id: 'reserva-entrada',
    titulo: 'Reserva para entrada',
    descricao: 'Construindo o montante inicial para o seu primeiro imóvel',
    xp: 100,
    isAdvanced: true,
    requiredXp: 400,
    requiredLevel: 2,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'A entrada costuma ser 20% do valor do imóvel. Se o apê custa R$ 350 mil, você precisa de R$ 70 mil. Focar em guardar R$ 1.500/mês te leva lá em 4 anos.',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'Use o FGTS a seu favor! Ele pode compor grande parte da entrada. O restante, invista em renda fixa atrelada à inflação (IPCA+).',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'Para um upgrade de imóvel, a venda do atual compõe a entrada. A reserva extra garante as taxas e a reforma do novo.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Ajudar os filhos com a entrada do imóvel é comum, mas não comprometa sua liquidez ou reserva de emergência.',
      }
    ],
  },
  {
    id: 'financiamento-imobiliario',
    titulo: 'Financiamento imobiliário',
    descricao: 'O que ninguém te conta sobre as taxas e parcelas',
    xp: 120,
    isAdvanced: true,
    requiredXp: 700,
    requiredLevel: 3,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'A parcela não é só o financiamento. Tem seguro, taxa de administração e correção (TR). E lembre-se: ITBI e cartório custam uns 4% do valor do imóvel!',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'Amortizar a dívida (pagar parcelas de trás para frente) reduz os juros absurdamente. R$ 1.000 a mais por mês pode tirar 10 anos do seu financiamento.',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'Fique atento à portabilidade de crédito. Se os juros caírem, você pode transferir sua dívida para outro banco com taxas menores.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Financiamentos longos na terceira idade têm seguros de vida (MIP) muito caros, o que encarece a parcela. Prazos menores são ideais.',
      }
    ],
  },
  {
    id: 'investindo-reserva',
    titulo: 'Investindo a reserva',
    descricao: 'Fazendo o dinheiro render enquanto você aguarda para comprar',
    xp: 150,
    isAdvanced: true,
    requiredXp: 1000,
    requiredLevel: 4,
    exemplos: [
      {
        faixaEtaria: 'gen-z',
        contexto: 'Se a meta é para daqui a 4 anos, não coloque em ações! Use Tesouro Selic ou CDBs de liquidez diária rendendo 100% do CDI para não correr risco de perder.',
      },
      {
        faixaEtaria: 'millennial',
        contexto: 'LCI e LCA são ótimas opções isentas de Imposto de Renda para prazos de 1 a 3 anos, ajudando a reserva da entrada a crescer mais rápido.',
      },
      {
        faixaEtaria: 'gen-x',
        contexto: 'Equilibre a carteira com títulos atrelados à inflação (IPCA) com vencimento próximo à data planejada para a compra do imóvel.',
      },
      {
        faixaEtaria: 'boomer',
        contexto: 'Mantenha o dinheiro em aplicações de baixíssimo risco e alta liquidez. A preservação do capital é a prioridade número um.',
      }
    ],
  }
];

// Retorna o exemplo mais relevante para o perfil
export function getExampleForProfile(lesson: Lesson, profile: UserProfile): string {
  const match = lesson.exemplos.find(e => e.faixaEtaria === profile.faixaEtaria);
  return match?.contexto ?? lesson.exemplos[0].contexto;
}
