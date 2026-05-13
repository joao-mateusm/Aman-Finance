import { useState, useEffect } from 'react';
import { ai, buildSystemPrompt } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';

export function useWelcomeNotification(profile: UserProfile, totalGasto: number) {
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchWelcomeMessage() {
      // Check if we already generated a message today
      const today = new Date().toLocaleDateString('pt-BR');
      const storedData = localStorage.getItem('finn_welcome_message');
      
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          if (parsed.date === today && parsed.message) {
            setWelcomeMessage(parsed.message);
            setIsLoading(false);
            return;
          }
        } catch (e) {
          // ignore parse error
        }
      }

      try {
        const boasVindasPrompt = `
          Gere uma mensagem de boas-vindas matinal para a ${profile.nome}.
          - Ela gastou R$ ${totalGasto} no cartão este mês
          - Objetivo: ${profile.objetivoFinanceiro}
          - Hoje é ${new Date().toLocaleDateString('pt-BR', {weekday:'long', day:'numeric', month:'long'})}
          
          Máximo 20 palavras. Tom amigo. Inclua uma pergunta ou call-to-action.
          Retorne APENAS o texto, sem formatação markdown e sem JSON.
        `;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: boasVindasPrompt,
          config: {
            systemInstruction: buildSystemPrompt(profile, {}),
          }
        });

        const message = response.text?.trim() || "Bom dia! Vamos focar na sua meta hoje?";
        
        setWelcomeMessage(message);
        localStorage.setItem('finn_welcome_message', JSON.stringify({
          date: today,
          message: message
        }));
      } catch (error) {
        console.error("Erro ao gerar mensagem de boas-vindas:", error);
        setWelcomeMessage(`Bom dia, ${profile.nome}! Pronta para mais um dia rumo à sua casa? 🏠`);
      } finally {
        setIsLoading(false);
      }
    }

    fetchWelcomeMessage();
  }, [profile.nome, profile.objetivoFinanceiro, totalGasto]);

  return { welcomeMessage, isLoading };
}
