import { useState, useEffect, useCallback } from 'react';
import { Type } from '@google/genai';
import { ai, buildSystemPrompt } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';
import { SmartAlert } from '../lib/alerts';

export function useGeminiAlerts(profile: UserProfile, gastosEfetivos: Record<string, number>) {
  const [alerts, setAlerts] = useState<SmartAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAlerts = useCallback(async (forceRefresh = false) => {
    try {
      setIsLoading(true);
      const cacheKey = `gemini_alerts_v3_${profile.nome}`;
      
      if (!forceRefresh) {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setAlerts(JSON.parse(cached));
          setIsLoading(false);
          return;
        }
      }

      const totalGasto = Object.values(gastosEfetivos).reduce((a, b) => a + b, 0);
      const sobra = profile.rendaMensal - totalGasto;
      const faltaParaMeta = Math.max(0, profile.valorObjetivo - profile.reservaFinanceira);

      const prompt = `
        Crie 2 alertas financeiros EXTREMAMENTE ESPECÍFICOS E ASSERTIVOS para ${profile.nome} (${profile.idade} anos, ${profile.vinculoTrabalhista}).
        
        ATENÇÃO — CONTEXTO DE BENEFÍCIOS (CRÍTICO PARA NÃO GERAR ALERTAS ERRADOS):
        - Vale Alimentação: R$ ${profile.beneficios.valeAlimentacao}/mês
        - Vale Refeição: R$ ${profile.beneficios.valeRefeicao}/mês
        - Vale Transporte: R$ ${profile.beneficios.valeTransporte}/mês
        - Total de benefícios em alimentação: R$ ${profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao}/mês

        OS VALORES DE GASTOS ABAIXO JÁ ESTÃO COM OS BENEFÍCIOS DESCONTADOS (são o que sai do bolso):
        ${Object.entries(gastosEfetivos).map(([k,v]) => `- ${k.charAt(0).toUpperCase() + k.slice(1)}: R$ ${v}`).join('\n')}

        Renda líquida: R$ ${profile.rendaMensal}
        Sobra estimada: R$ ${sobra}
        Meta: ${profile.objetivoFinanceiro} (faltam R$ ${faltaParaMeta})
        
        Maiores gastos (ATENÇÃO AQUI):
        ${Object.entries(gastosEfetivos).sort(([,a],[,b])=>b-a).slice(0,3).map(([k,v])=>`- ${k}: R$ ${v}`).join('\n')}
        
        REGRAS ABSOLUTAS:
        1. NUNCA alerte sobre um gasto que é naturalmente coberto por benefício.
        2. Se o gasto efetivo de alimentação for menor ou igual a R$ 200, não é um problema — não gere alerta sobre isso.
        3. Foque nos gastos efetivos mais altos em relação à sobra disponível.
        4. Máximo 60 caracteres no campo 'body'.
        5. Tom de parceiro, nunca de fiscal.
        6. Formato de notificação push (curto e grosso).
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
          systemInstruction: buildSystemPrompt(profile, gastosEfetivos),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              alertas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["warning", "info", "success", "danger"] },
                    emoji: { type: Type.STRING },
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                    ctaLabel: { type: Type.STRING, nullable: true },
                    ctaRoute: { type: Type.STRING, nullable: true },
                    dismissible: { type: Type.BOOLEAN }
                  },
                  required: ["id", "type", "emoji", "title", "body", "dismissible"]
                }
              }
            },
            required: ["alertas"]
          }
        }
      });
      
      const text = result.text || '{"alertas": []}';
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(jsonStr);
      
      const newAlerts = parsed.alertas || [];
      setAlerts(newAlerts);
      sessionStorage.setItem(`gemini_alerts_v3_${profile.nome}`, JSON.stringify(newAlerts));
      
    } catch (error) {
      console.error('Erro ao gerar alertas:', error);
      // Fallback
      setAlerts([
        {
          id: 'fallback-1',
          type: 'info',
          emoji: '💡',
          title: 'Dica do Finn',
          body: 'Continue registrando seus gastos para eu te ajudar melhor!',
          dismissible: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [profile, gastosEfetivos]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const dismissAlert = (id: string) => {
    const newAlerts = alerts.filter(a => a.id !== id);
    setAlerts(newAlerts);
    sessionStorage.setItem(`gemini_alerts_v3_${profile.nome}`, JSON.stringify(newAlerts));
  };

  return { alerts, isLoading, dismissAlert, refreshAlerts: () => fetchAlerts(true) };
}
