import { useState, useEffect } from 'react';
import { Type } from '@google/genai';
import { ai } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';

export interface InvoiceInsight {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export function useGeminiInvoiceInsight(
  profile: UserProfile,
  totalGasto: number,
  mesAtual: string,
  topCategorias: string[],
  mensalidadeNecessaria: number,
  totais: Record<string, number>
) {
  const [insights, setInsights] = useState<InvoiceInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (totalGasto === 0 || topCategorias.length === 0) return;

    const fetchInsight = async () => {
      setIsLoading(true);
      try {
        const categoriasFormatadas = Object.entries(totais)
          .map(([k,v]) => `- ${k}: R$ ${v}`)
          .join('\n');

        const prompt = `
Você é um mentor financeiro.

Com base no perfil e nos gastos do usuário, gere insights claros e acionáveis.

Dados:

Objetivo: ${profile.objetivoFinanceiro} (precisa poupar R$ ${mensalidadeNecessaria}/mês)

Gastos por categoria:
${categoriasFormatadas}

Renda mensal: R$ ${profile.rendaMensal}

Tarefa:

Gerar no máximo 5 insights úteis.

Exemplo de insight bom:

"Você gastou 28% da renda com delivery, o ideal seria até 10%."
        `;

        const result = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
          config: {
            temperature: 0.7,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["low", "medium", "high"] }
                },
                required: ["title", "description", "severity"]
              }
            }
          }
        });

        const text = result.text || '[]';
        const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
        setInsights(parsed);
      } catch (error) {
        console.error('Erro ao gerar insight da fatura:', error);
        setInsights([
          {
            title: "Atenção aos gastos",
            description: "Parece que você teve alguns gastos não planejados. Que tal revisar suas categorias principais para focar na sua meta?",
            severity: "medium"
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInsight();
  }, [profile, totalGasto, mesAtual, topCategorias, mensalidadeNecessaria, totais]);

  return { insights, isLoading };
}
