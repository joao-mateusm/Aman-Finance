import { useState, useEffect, useCallback } from 'react';
import { Type } from '@google/genai';
import { ai } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';

export interface DesafioGerado {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  impactoEstimado: string;
  tipo: 'diario' | 'semanal';
  totalStages?: number; // How many times they need to check in
  actionType?: 'check-in' | 'quiz';
}

export function useGeminiDesafios(profile: UserProfile, gastos: Record<string, number>, totalGasto: number) {
  const [desafios, setDesafios] = useState<DesafioGerado[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDesafios = useCallback(async (forceRefresh = false) => {
    try {
      setIsLoading(true);
      if (!forceRefresh) {
        const cachedStr = localStorage.getItem('aman_desafios_gerados');
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          const umDiaAtras = Date.now() - 24 * 60 * 60 * 1000;
          if (cached && cached.timestamp > umDiaAtras) {
            setDesafios(cached.desafios);
            setIsLoading(false);
            return;
          }
        }
      }

      const categoriasFormatadas = Object.entries(gastos)
        .map(([k,v]) => `- ${k}: R$ ${v}`)
        .join('\n');

      const prompt = `
Você é o Finn, um mentor financeiro gamificado.
O objetivo principal do usuário é: "${profile.objetivoFinanceiro}".

Crie 3 desafios financeiros (1 diário e 2 semanais) focados em CRIAR HÁBITOS (micro-hábitos) baseados nos gastos reais:
Renda: R$ ${profile.rendaMensal}
Maiores gastos:
${categoriasFormatadas}

Regras para os desafios:
1. FOCO EM MICRO-HÁBITOS: Ações fáceis porém repetíveis ao longo de dias (ex: "Ficar 3 dias sem pedir delivery" para um desafio semanal).
2. Ancore SEMPRE o desafio ao objetivo ("${profile.objetivoFinanceiro}").
3. Seja provocativo e divertido.
4. Estime um impacto financeiro realista (ex: "R$ 40", "R$ 150").
5. O primeiro desafio deve ser o "Desafio do Dia" (totalStages: 1 ou 2, tipo: 'diario'). Os outros dois "Desafios da Semana" (totalStages: de 3 a 7, tipo: 'semanal').
6. Atribua um totalStages (quantas vezes o usuário precisa interagir/validar o desafio para concluir). Para diário, 1 ou 2 (manhã/noite). Para semanal, entre 3 a 7 dias de progresso.
7. Use 'check-in' para actionType.

Retorne um JSON com um array de 3 objetos.
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
                impactoEstimado: { type: Type.STRING },
                tipo: { type: Type.STRING, enum: ["diario", "semanal"] },
                totalStages: { type: Type.INTEGER },
                actionType: { type: Type.STRING, enum: ["check-in", "quiz"] }
              },
              required: ["id", "title", "description", "difficulty", "impactoEstimado", "tipo", "totalStages", "actionType"]
            }
          }
        }
      });
      
      const text = result.text || '[]';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
      
      setDesafios(parsed);
      localStorage.setItem('aman_desafios_gerados', JSON.stringify({
        desafios: parsed,
        timestamp: Date.now()
      }));
      
    } catch (error) {
      console.error('Erro ao gerar desafios:', error);
      setDesafios([
        { id: '1', title: 'Dia do "Tem em Casa"', description: `Bora acelerar esse objetivo: ${profile.objetivoFinanceiro}? Hoje é dia de comer o que tem na geladeira e ignorar o app de delivery.`, difficulty: 'medium', impactoEstimado: 'R$ 45', tipo: 'diario', totalStages: 1, actionType: 'check-in' },
        { id: '2', title: 'Faxina nas Assinaturas', description: `Aquela assinatura que você não usa há 2 meses está atrasando seu sonho. Cancele pelo menos uma hoje.`, difficulty: 'easy', impactoEstimado: 'R$ 30', tipo: 'semanal', totalStages: 3, actionType: 'check-in' }
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [profile, gastos, totalGasto]);

  useEffect(() => {
    fetchDesafios();
  }, [fetchDesafios]);

  return { desafios, isLoading, refreshDesafios: () => fetchDesafios(true) };
}
