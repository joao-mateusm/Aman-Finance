import { GoogleGenAI, Type } from '@google/genai';
import { Transacao } from './mockInvoices';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractInvoiceFromPDF(pdfBase64: string): Promise<Transacao[]> {
  const prompt = `
Você é um especialista em análise de gastos pessoais.

Receberá um arquivo PDF de uma fatura de cartão de crédito.

Sua tarefa é:

1) identificar cada gasto
2) identificar o valor
3) categorizar o gasto da forma mais precisa possível
4) retornar os dados estruturados

Categorias possíveis (use EXATAMENTE esses nomes):

- Alimentação
- Transporte
- Moradia
- Assinaturas (ex: Netflix, Spotify)
- Lazer
- Compras Online (ex: Mercado Livre, Amazon, Shopee)
- Viagens (ex: Hoteis, Airbnb, Passagens aéreas, Decolar, Uber Trips)
- Saúde (ex: Farmácia, Smartfit, Gympass, Unimed)
- Educação
- Outros

Regras CRÍTICAS:

- DEDUZIR A CATEGORIA PELO NOME: "Smartfit" = Saúde. "Mercado Livre" ou "Amazon" = Compras Online. "Gol" ou "Azul" = Viagens. "Ifood" = Alimentação.
- USE OUTROS APENAS EM ÚLTIMO CASO.
- não invente dados
- ignore linhas que não sejam gastos
- valores devem ser numéricos
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'application/pdf', data: pdfBase64 } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transactions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                merchant: { type: Type.STRING },
                value: { type: Type.NUMBER },
                category: { type: Type.STRING },
                confidence: { type: Type.NUMBER }
              },
              required: ["merchant", "value", "category", "confidence"]
            }
          }
        },
        required: ["transactions"]
      }
    }
  });

  const text = response.text || '';
  const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
  
  return parsed.transactions.map((t: any) => ({
    data: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    descricao: t.merchant,
    valor: t.value,
    categoria: t.category.toLowerCase(),
    estabelecimento: t.merchant,
  }));
}
