import { useState, useCallback } from 'react';
import { ai, buildSystemPrompt } from '../lib/gemini';
import { useProfile } from '../context/ProfileContext';
import { UserProfile } from '../lib/userProfile';

export interface ChatMessage {
  id: string;
  role: 'user' | 'finn';
  text: string;
  timestamp: Date;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const getMockWelcome = (profile: UserProfile): string => {
  const nome = profile.nome || 'lá';
  const objetivo = profile.objetivoFinanceiro || 'seus objetivos';
  const foodSpend = profile.faturaDetalhada?.alimentacao || profile.gastos?.alimentacao || 0;
  
  if (foodSpend > 0) {
    return `Oi, ${nome}! Vi que você tem gastado em torno de ${formatCurrency(foodSpend)} com alimentação. Que tal a gente tentar otimizar isso para sobrar mais para ${objetivo}?`;
  }
  
  return `Oi, ${nome}! Que bom te ver por aqui. Bora focar na sua meta: ${objetivo}?`;
};

const getMockResponses = (profile: UserProfile): string[] => {
  const objetivo = profile.objetivoFinanceiro || 'sua meta';
  const reserva = profile.reservaFinanceira || 0;
  const objetivoFormatado = profile.valorObjetivo > 0 ? formatCurrency(profile.valorObjetivo) : objetivo;
  
  const responses = [];
  
  if (reserva > 0) {
    responses.push(`Você já tem ${formatCurrency(reserva)} guardados! Se cortarmos despesas desnecessárias, você chega em ${objetivoFormatado} mais rápido. Bora tentar?`);
  } else {
    responses.push(`O primeiro passo para alcançar ${objetivo} é criar sua reserva. Topa o desafio de guardar um pouco esse mês?`);
  }
  
  responses.push(`Aquele gasto extra pode ter pesado um pouco, mas a sua saúde financeira tem bastante potencial. Vamos manter o foco em ${objetivo}!`);
  responses.push(`Ter rotina de organização é o primeiro passo para o sucesso! Continue assim e você vai longe.`);
  responses.push(`Com disciplina e ajustando algumas coisas, você atinge ${objetivo} rapidinho. Topa o desafio de poupar um pouquinho mais hoje?`);
  
  return responses;
};

const getMockQuickReplies = (profile: UserProfile): string[] => {
  const objetivo = profile.objetivoFinanceiro || 'minha meta';
  return ['Como economizar no dia a dia?', `Mais dicas sobre: ${objetivo}`, 'Ver meu progresso'];
};

export function useFinnChat() {
  const { profile } = useProfile();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<any>(null);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [mockIndex, setMockIndex] = useState(0);

  const isDemoMode = !process.env.GEMINI_API_KEY;

  // Inicializa o chat com o system prompt da Julia
  const initChat = useCallback(async () => {
    setIsLoading(true);
    
    if (isDemoMode) {
      setTimeout(() => {
        setMessages([{
          id: '0',
          role: 'finn',
          text: getMockWelcome(profile),
          timestamp: new Date(),
        }]);
        setQuickReplies(getMockQuickReplies(profile));
        setIsLoading(false);
      }, 1000);
      return;
    }

    try {
      const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const fatura = profile.faturaDetalhada || profile.historicoMeses?.[currentMonthKey]?.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
      
      const gastoAlimentacaoFixo = Math.max(0, profile.gastos.alimentacao - (profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao));
      const gastoTransporteFixo = Math.max(0, profile.gastos.transporte - profile.beneficios.valeTransporte);

      const gastosReais: Record<string, number> = {
        'moradia': profile.gastos.moradia + (fatura.moradia || 0),
        'alimentação': gastoAlimentacaoFixo + (fatura.alimentacao || 0),
        'transporte': gastoTransporteFixo + (fatura.transporte || 0),
        'assinaturas': profile.gastos.assinaturas + (fatura.assinaturas || 0),
        'saúde': fatura.saude || 0,
        'viagens': fatura.viagens || 0,
        'educação': fatura.educacao || 0,
        'compras online': fatura.comprasOnline || 0,
        'lazer': fatura.lazer || 0,
        'outros': profile.gastos.outros + (fatura.outros || 0),
        'dívidas': profile.dividas.cartaoCredito + profile.dividas.emprestimos + profile.dividas.parcelamentos,
      };

      // Limpar negativos
      for (const key in gastosReais) {
        if (gastosReais[key] < 0) gastosReais[key] = 0;
      }

      const systemPrompt = buildSystemPrompt(profile, gastosReais);

      const newChat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.8,
        }
      });

      // Mensagem de boas-vindas contextual
      const welcomeMsg = await newChat.sendMessage({
        message: `Oi Finn, inicie a conversa com a ${profile.nome}. Seja suuuuper curto (MÁXIMO de 2 frases curtas, sem quebras de linha e sem tópicos). Diga 'Oi, ${profile.nome}! Sou o Finn...', faça um único comentário rápido sobre um número do perfil dela e termine OBRIGATORIAMENTE com uma pergunta engajadora (ex: "Como posso te ajudar hoje?" ou "Sobre o que quer conversar?").`
      });

      setChat(newChat);
      setMessages([{
        id: '0',
        role: 'finn',
        text: welcomeMsg.text || 'Olá! Sou o Finn.',
        timestamp: new Date(),
      }]);

      // Gerar sugestões iniciais
      try {
        const suggestionsResult = await newChat.sendMessage({
          message: 'Sugira 3 perguntas curtas de follow-up que a usuária pode querer fazer agora. Retorne apenas um JSON: {"sugestoes": ["...", "...", "..."]}'
        });
        const text = suggestionsResult.text || '{"sugestoes": []}';
        const jsonStr = text.replace(/```json|```/g, '').trim();
        const { sugestoes } = JSON.parse(jsonStr);
        setQuickReplies(sugestoes || []);
      } catch (e) {
        setQuickReplies(['Como posso economizar mais?', 'Dicas para minha meta?']);
      }

    } catch (err) {
      console.error(err);
      // Fallback on error
      setMessages([{
        id: '0',
        role: 'finn',
        text: getMockWelcome(profile),
        timestamp: new Date(),
      }]);
      setQuickReplies(getMockQuickReplies(profile));
    } finally {
      setIsLoading(false);
    }
  }, [profile, isDemoMode]);

  const sendMessage = useCallback(async (text: string) => {
    if (isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setQuickReplies([]);

    if (isDemoMode || !chat) {
      setTimeout(() => {
        const mockResponses = getMockResponses(profile);
        const finnMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'finn',
          text: mockResponses[mockIndex % mockResponses.length],
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, finnMsg]);
        setMockIndex(prev => prev + 1);
        setQuickReplies(getMockQuickReplies(profile));
        setIsLoading(false);
      }, 1500);
      return;
    }

    try {
      const result = await chat.sendMessage({ message: text });
      const finnMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'finn',
        text: result.text || '',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, finnMsg]);

      // Gerar sugestões
      try {
        const suggestionsResult = await chat.sendMessage({
          message: 'Sugira 3 perguntas curtas de follow-up que a usuária pode querer fazer agora. Retorne apenas um JSON: {"sugestoes": ["...", "...", "..."]}'
        });
        const jsonStr = (suggestionsResult.text || '').replace(/```json|```/g, '').trim();
        const { sugestoes } = JSON.parse(jsonStr);
        setQuickReplies(sugestoes || []);
      } catch (e) {
        // ignore
      }

    } catch (err) {
      const mockResponses = getMockResponses(profile);
      const finnMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'finn',
        text: mockResponses[mockIndex % mockResponses.length],
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, finnMsg]);
      setMockIndex(prev => prev + 1);
      setQuickReplies(getMockQuickReplies(profile));
    } finally {
      setIsLoading(false);
    }
  }, [chat, isLoading, isDemoMode, mockIndex]);

  return { messages, isLoading, quickReplies, initChat, sendMessage };
}
