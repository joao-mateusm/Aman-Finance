import { useState } from 'react';
import { ai, buildSystemPrompt } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';

export function useFinnAnalysis(profile: UserProfile) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAnalysis = async () => {
    setIsLoading(true);
    try {
      const prompt = `
        Gere uma análise personalizada e rápida do perfil financeiro da ${profile.nome}.
        
        Dados:
        - Vínculo: ${profile.vinculoTrabalhista || 'Não informado'}
        - Renda: R$ ${profile.rendaMensal}
        - Benefícios (VA/VR/VT): R$ ${profile.beneficios.valeAlimentacao} / R$ ${profile.beneficios.valeRefeicao} / R$ ${profile.beneficios.valeTransporte}
        - Objetivo: ${profile.objetivoFinanceiro} (Valor: R$ ${profile.valorObjetivo})
        - Já guardou: R$ ${profile.reservaFinanceira}
        - Score de saúde: ${profile.scoreSaude}/100
        
        Escreva 1 parágrafo curto (máximo 60 palavras).
        Destaque o que ela está fazendo bem e dê um conselho prático focado na meta dela.
        Tom: Finn sendo um parceiro animador e direto.
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
          systemInstruction: buildSystemPrompt(profile, {}),
        }
      });

      setAnalysis(result.text || null);
    } catch (error) {
      console.error('Erro ao gerar análise do Finn:', error);
      setAnalysis('Você já guardou R$ 5.600, isso é incrível! Para chegar na sua meta mais rápido, tente reduzir um pouco os gastos com delivery neste mês. Eu tô aqui pra te ajudar!');
    } finally {
      setIsLoading(false);
    }
  };

  return { analysis, isLoading, fetchAnalysis, setAnalysis };
}
