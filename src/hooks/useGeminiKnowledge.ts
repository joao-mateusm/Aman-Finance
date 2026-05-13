import { useState, useEffect, useCallback } from 'react';
import { Type } from '@google/genai';
import { ai } from '../lib/gemini';
import { UserProfile } from '../lib/userProfile';

export interface TopicoAula {
  titulo: string;
  texto: string;
  iconeEmoji: string;
}

export interface SugestaoConteudo {
  titulo: string;
  descricao: string;
  tipo: string;
}

export interface QuizPergunta {
  pergunta: string;
  opcoes: string[];
  indexCorreta: number;
  mensagemAcerto: string;
  mensagemErro: string;
}

export interface AulaGerada {
  id: string;
  titulo: string;
  descricao: string;
  xp: number;
  requiredLevel: number;
  exemploPratico: string;
  topicos: TopicoAula[];
  sugestoes: SugestaoConteudo[];
  quiz: QuizPergunta[];
}

export function useGeminiKnowledge(profile: UserProfile) {
  const [trilha, setTrilha] = useState<AulaGerada[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrilha = useCallback(async (forceRefresh = false) => {
    try {
      setIsLoading(true);
      const cacheKey = `aman_knowledge_v2_${profile.nome}_${profile.objetivoFinanceiro}`;
      
      if (!forceRefresh) {
        const cachedStr = localStorage.getItem(cacheKey);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          // Atualiza a cada 7 dias ou se forçado
          const seteDiasAtras = Date.now() - 7 * 24 * 60 * 60 * 1000;
          if (cached && cached.timestamp > seteDiasAtras) {
            setTrilha(cached.trilha);
            setIsLoading(false);
            return;
          }
        }
      }

      const prompt = `
Você é o Finn, um mentor financeiro especialista, amigável e focado na prática para jovens adultos (24 a 29 anos). Sua comunicação é estilo "micro-learning": rápida, envolvente, mas que entrega MUITO CONTEÚDO TÉCNICO E VALIOSO (nada de conselhos genéricos e rasos).

Crie uma TRILHA DE CONHECIMENTO totalmente customizada para este usuário.
Usuário: ${profile.nome}, ${profile.idade} anos.
Objetivo Principal: ${profile.objetivoFinanceiro}
Renda: R$ ${profile.rendaMensal}
Divídas Totais: R$ ${profile.dividas.cartaoCredito + profile.dividas.emprestimos + profile.dividas.parcelamentos}

Crie exatamente 5 aulas sequenciais. É OBRIGATÓRIO ensinar conceitos reais financeiros em cada uma. NÃO DIGA apenas "anote seus gastos", ensine frameworks.

Nível 1: Estratégia de Base (Nada de "só anote gastos"). Ensine métodos práticos (ex: Regra 50/30/20, Tática de 'Pague-se Primeiro', 'Orçamento Base Zero') aplicados à renda de R$ ${profile.rendaMensal}. Dê ferramentas reais.
Nível 2: Hackeando Custos. Custos invisíveis, efeito Latte, ancoragem de preço de streaming, como o cartão de crédito pode dar lucro (milhas/cashback) ou te quebrar.
Nível 3: Reserva Estratégica vs ${profile.objetivoFinanceiro}. Matemática de juros aplicados para chegar nesse objetivo. Reserva de liquidez.
Nível 4: Investimentos Iniciais sem segredo. Como funciona 100% do CDI, o que é a Selic (na prática), Caixinhas de banco, LCI/LCA isento de Imposto de Renda.
Nível 5: Acelerador de Longo Prazo e Juros Compostos. Títulos IPCA+ para não perder pra inflação e o poder do tempo no resultado final.

Para CADA aula, gere:
- 3 tópicos ("topicos") de aprofundamento reais, com 'dicas de ouro'.
- Um "exemploPratico" com um cenário matemático/contexto usando EXATAMENTE a Renda dele e seu objetivo.
- Um array "sugestoes" contendo 2 sugestões de conteúdos externos (livro, artigo, podcast, etc) recomendados, onde cada objeto tem "titulo", "descricao" e "tipo".
- Um array "quiz" contendo exatamente 2 a 3 perguntas de múltipla escolha baseadas na aula para validar o aprendizado. Ajuste o nível da dificuldade com base no 'requiredLevel' da aula. Cada pergunta tem "pergunta", "opcoes" (array com umas 4 opções), "indexCorreta" (o index de zero a X da opção certa na lista), "mensagemAcerto", "mensagemErro".

Retorne SOMENTE um JSON com um array de 5 objetos nas seguintes propriedades:
"id" (ex: "modulo-1"),
"titulo",
"descricao" (curta, 1 frase de impacto),
"xp" (entre 100 e 200),
"requiredLevel" (1, 2, 3, 4 e 5 respectivamente),
"exemploPratico" (um parágrafo muito prático),
"topicos" (array de 3 objetos com "titulo", "texto" e "iconeEmoji" apenas. O 'texto' deve ter conteúdo suficiente, entre 2 a 3 frases bem ricas),
"sugestoes" (array com objetos de título, descrição e tipo),
"quiz" (array de perguntas).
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
                id: { type: Type.STRING },
                titulo: { type: Type.STRING },
                descricao: { type: Type.STRING },
                xp: { type: Type.INTEGER },
                requiredLevel: { type: Type.INTEGER },
                exemploPratico: { type: Type.STRING },
                topicos: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      titulo: { type: Type.STRING },
                      texto: { type: Type.STRING },
                      iconeEmoji: { type: Type.STRING }
                    },
                    required: ["titulo", "texto", "iconeEmoji"]
                  }
                },
                sugestoes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      titulo: { type: Type.STRING },
                      descricao: { type: Type.STRING },
                      tipo: { type: Type.STRING }
                    },
                    required: ["titulo", "descricao", "tipo"]
                  }
                },
                quiz: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      pergunta: { type: Type.STRING },
                      opcoes: { type: Type.ARRAY, items: { type: Type.STRING } },
                      indexCorreta: { type: Type.INTEGER },
                      mensagemAcerto: { type: Type.STRING },
                      mensagemErro: { type: Type.STRING }
                    },
                    required: ["pergunta", "opcoes", "indexCorreta", "mensagemAcerto", "mensagemErro"]
                  }
                }
              },
              required: ["id", "titulo", "descricao", "xp", "requiredLevel", "exemploPratico", "topicos", "sugestoes", "quiz"]
            }
          }
        }
      });
      
      const text = result.text || '[]';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
      
      setTrilha(parsed);
      localStorage.setItem(cacheKey, JSON.stringify({
        trilha: parsed,
        timestamp: Date.now()
      }));
      
    } catch (error) {
      console.error('Erro ao gerar trilha de conhecimento:', error);
      // Fallback em caso de falha da API
      setTrilha([
        {
          id: 'modulo-1',
          titulo: 'Fundamentos da sua Trilha',
          descricao: 'Vamos entender de onde vem e para onde vai seu dinheiro.',
          xp: 50,
          requiredLevel: 1,
          exemploPratico: `Baseado na sua renda, vamos começar anotando o básico para chegar no seu objetivo de ${profile.objetivoFinanceiro}.`,
          topicos: [
            { titulo: 'O mapa do dinheiro', texto: 'Saber para onde o dinheiro vai é o primeiro passo.', iconeEmoji: '🗺️' },
            { titulo: 'Gastos essenciais', texto: 'Separe o que é preciso do que é desejo.', iconeEmoji: ' necessities ' }
          ]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    fetchTrilha();
  }, [fetchTrilha]);

  const getAulaById = useCallback((id: string) => {
    return trilha.find(t => t.id === id);
  }, [trilha]);

  return { trilha, getAulaById, isLoading, refreshTrilha: () => fetchTrilha(true) };
}
