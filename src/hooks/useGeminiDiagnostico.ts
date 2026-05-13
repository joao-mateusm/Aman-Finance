import { GoogleGenAI, Type } from '@google/genai';
import { UserProfile } from '../lib/userProfile';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function gerarDiagnostico(profile: UserProfile): Promise<{
  profile: string;
  score: number;
  main_risks: string[];
  positive_habits: string[];
}> {
  // Pega a fatura do mês atual ou mockada (caso null)
  const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const fatura = profile.faturaDetalhada || profile.historicoMeses?.[currentMonthKey]?.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
  
  // Abate os benefícios apenas dos gastos fixos informados
  const gastoAlimentacaoFixo = Math.max(0, profile.gastos.alimentacao - (profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao));
  const gastoTransporteFixo = Math.max(0, profile.gastos.transporte - profile.beneficios.valeTransporte);
  
  const gastoAlimentacaoEfetivo = gastoAlimentacaoFixo + (fatura.alimentacao || 0);
  const gastoTransporteEfetivo = gastoTransporteFixo + (fatura.transporte || 0);
  const gastoMoradiaEfetivo = profile.gastos.moradia + (fatura.moradia || 0);
  const gastoAssinaturasEfetivo = profile.gastos.assinaturas + (fatura.assinaturas || 0);
  const gastoOutrosEfetivo = profile.gastos.outros + (fatura.outros || 0);
  const gastoViagensEfetivo = fatura.viagens || 0;
  const gastoSaudeEfetivo = fatura.saude || 0;
  const gastoEducacaoEfetivo = fatura.educacao || 0;
  const gastoComprasOnlineEfetivo = fatura.comprasOnline || 0;
  const gastoLazerEfetivo = fatura.lazer || 0;

  const totalGastoEfetivo = 
    gastoMoradiaEfetivo + 
    gastoAlimentacaoEfetivo + 
    gastoTransporteEfetivo + 
    gastoAssinaturasEfetivo + 
    gastoOutrosEfetivo + 
    gastoViagensEfetivo + 
    gastoSaudeEfetivo + 
    gastoEducacaoEfetivo + 
    gastoComprasOnlineEfetivo + 
    gastoLazerEfetivo;

  const sobraEfetiva = profile.rendaMensal - totalGastoEfetivo;
  const estaEmDeficit = sobraEfetiva < 0;

  const categoriasFormatadas = `
- Moradia: R$ ${gastoMoradiaEfetivo}
- Alimentação: R$ ${gastoAlimentacaoEfetivo}
- Transporte: R$ ${gastoTransporteEfetivo}
- Assinaturas: R$ ${gastoAssinaturasEfetivo}
- Saúde: R$ ${gastoSaudeEfetivo}
- Educação: R$ ${gastoEducacaoEfetivo}
- Compras Online: R$ ${gastoComprasOnlineEfetivo}
- Lazer: R$ ${gastoLazerEfetivo}
- Viagens: R$ ${gastoViagensEfetivo}
- Outros: R$ ${gastoOutrosEfetivo}
  `.trim();

  const dividasFormatadas = `
- Cartão de crédito (atraso/antigo): R$ ${profile.dividas.cartaoCredito}
- Empréstimos: R$ ${profile.dividas.emprestimos}
- Parcelamentos: R$ ${profile.dividas.parcelamentos}
  `.trim();

  const prompt = `
Você é um mentor financeiro.

Receberá um resumo de gastos mensais de um usuário.

Dados:

Vínculo de trabalho: ${profile.vinculoTrabalhista || 'Não informado'}
Renda mensal: R$ ${profile.rendaMensal}
Total Gasto Efetivo: R$ ${totalGastoEfetivo}
Sobra Efetiva do Mês: R$ ${sobraEfetiva} (${estaEmDeficit ? 'DÉFICIT - GASTANDO MAIS DO QUE GANHA' : 'SUPERÁVIT'})

Gastos por categoria (Os benefícios já foram abatidos, esses são os valores efetivos gastos com dinheiro do próprio bolso no mês, somando gastos fixos informados e faturas do cartão de crédito):
${categoriasFormatadas}

Dívidas de longo prazo / Acumuladas:
${dividasFormatadas}

Reserva financeira atual: R$ ${profile.reservaFinanceira}
Objetivo financeiro: ${profile.objetivoFinanceiro} (Valor: R$ ${profile.valorObjetivo})

Tarefa:

1) classificar o perfil financeiro do usuário
2) identificar riscos
3) identificar hábitos positivos
4) gerar um score de saúde financeira de 0 a 100

Perfis possíveis:

- desorganizado (gastador, em déficit ou acumulando dívidas de longo prazo sem plano)
- gastador (gasta toda a renda e não poupa)
- equilibrado (as contas fecham e sobra pelo menos um pouco)
- poupador (consegue poupar com constância)
- investidor (poupa muito ou já tem muito guardado)

Regras:
1. Se Total Gasto Efetivo > Renda mensal, O USUÁRIO ESTÁ EM DÉFICIT. Isso significa que ele NÃO poupa, a situação DEVE ser classificada como "gastador" ou "desorganizado". O score de saúde financeira deve ser abaixo de 40. E o texto deve refletir a gravidade do déficit nos riscos.
2. NUNCA invente números ou estimativas de poupança positiva se o usuário gastou mais do que ganhou e o 'Sobra Efetiva do Mês' for negativo.
3. Se Total Gasto Efetivo for próximo da Renda (Sobra Efetiva próxima a 0), a capacidade de poupança é mínima.  
4. Baseie-se APENAS nos dados fornecidos acima.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          profile: { type: Type.STRING, enum: ["desorganizado", "gastador", "equilibrado", "poupador", "investidor"] },
          score: { type: Type.INTEGER },
          main_risks: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          positive_habits: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["profile", "score", "main_risks", "positive_habits"]
      }
    }
  });

  const text = response.text || '';
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}
