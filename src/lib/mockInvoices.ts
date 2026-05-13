export interface Transacao {
  data: string;
  descricao: string;
  valor: number;
  categoria: string;
  estabelecimento: string;
}

export const invoicesMock: Record<string, Transacao[]> = {
  'Janeiro 2025': [
    { data: '03/01', descricao: 'iFood', valor: 87.50, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '05/01', descricao: 'Shopee', valor: 134.90, categoria: 'compras-online', estabelecimento: 'Shopee' },
    { data: '07/01', descricao: 'Netflix', valor: 39.90, categoria: 'assinaturas', estabelecimento: 'Netflix' },
    { data: '08/01', descricao: 'Uber', valor: 45.20, categoria: 'transporte', estabelecimento: 'Uber' },
    { data: '10/01', descricao: 'Mercado Extra', valor: 210.00, categoria: 'alimentação', estabelecimento: 'Supermercado' },
    { data: '12/01', descricao: 'Farmácia', valor: 68.50, categoria: 'saúde', estabelecimento: 'Drogasil' },
    { data: '14/01', descricao: 'iFood', valor: 65.00, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '15/01', descricao: 'Amazon', valor: 189.99, categoria: 'compras-online', estabelecimento: 'Amazon' },
    { data: '18/01', descricao: 'Spotify', valor: 21.90, categoria: 'assinaturas', estabelecimento: 'Spotify' },
    { data: '20/01', descricao: 'Cinema', valor: 54.00, categoria: 'lazer', estabelecimento: 'Cinemark' },
    { data: '22/01', descricao: 'Restaurante', valor: 92.00, categoria: 'alimentação', estabelecimento: 'Outback' },
    { data: '25/01', descricao: 'Rappi', valor: 43.00, categoria: 'alimentação', estabelecimento: 'Rappi' },
    { data: '28/01', descricao: 'Mercado Livre', valor: 156.00, categoria: 'compras-online', estabelecimento: 'Mercado Livre' },
    { data: '30/01', descricao: 'Bar com amigos', valor: 78.00, categoria: 'lazer', estabelecimento: 'Bar' },
  ],
  'Fevereiro 2025': [
    { data: '02/02', descricao: 'iFood', valor: 92.00, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '04/02', descricao: 'Shopee', valor: 245.80, categoria: 'compras-online', estabelecimento: 'Shopee' },
    { data: '06/02', descricao: 'Netflix', valor: 39.90, categoria: 'assinaturas', estabelecimento: 'Netflix' },
    { data: '08/02', descricao: 'Uber', valor: 38.40, categoria: 'transporte', estabelecimento: 'Uber' },
    { data: '10/02', descricao: 'Pão de Açúcar', valor: 187.00, categoria: 'alimentação', estabelecimento: 'Supermercado' },
    { data: '12/02', descricao: 'Carnaval - bar', valor: 145.00, categoria: 'lazer', estabelecimento: 'Bar' },
    { data: '14/02', descricao: 'Presente Dia dos Namorados', valor: 189.00, categoria: 'compras-online', estabelecimento: 'Amazon' },
    { data: '16/02', descricao: 'Spotify', valor: 21.90, categoria: 'assinaturas', estabelecimento: 'Spotify' },
    { data: '18/02', descricao: 'iFood', valor: 71.50, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '20/02', descricao: 'Roupa - Zara', valor: 312.00, categoria: 'compras-online', estabelecimento: 'Zara' },
    { data: '25/02', descricao: 'Mercado', valor: 198.00, categoria: 'alimentação', estabelecimento: 'Supermercado' },
    { data: '27/02', descricao: 'Show de música', valor: 120.00, categoria: 'lazer', estabelecimento: 'Eventim' },
  ],
  'Março 2025': [
    { data: '01/03', descricao: 'iFood', valor: 78.00, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '03/03', descricao: 'Amazon', valor: 98.50, categoria: 'compras-online', estabelecimento: 'Amazon' },
    { data: '05/03', descricao: 'Netflix', valor: 39.90, categoria: 'assinaturas', estabelecimento: 'Netflix' },
    { data: '07/03', descricao: 'Uber', valor: 52.30, categoria: 'transporte', estabelecimento: 'Uber' },
    { data: '09/03', descricao: 'Supermercado', valor: 223.00, categoria: 'alimentação', estabelecimento: 'Supermercado' },
    { data: '11/03', descricao: 'Farmácia', valor: 45.00, categoria: 'saúde', estabelecimento: 'Ultrafarma' },
    { data: '13/03', descricao: 'Spotify', valor: 21.90, categoria: 'assinaturas', estabelecimento: 'Spotify' },
    { data: '15/03', descricao: 'iFood', valor: 95.00, categoria: 'alimentação', estabelecimento: 'iFood' },
    { data: '18/03', descricao: 'Shopee', valor: 167.40, categoria: 'compras-online', estabelecimento: 'Shopee' },
    { data: '20/03', descricao: 'Balada', valor: 85.00, categoria: 'lazer', estabelecimento: 'Club' },
    { data: '22/03', descricao: 'Mercado Livre', valor: 134.00, categoria: 'compras-online', estabelecimento: 'Mercado Livre' },
    { data: '25/03', descricao: 'Restaurante', valor: 110.00, categoria: 'alimentação', estabelecimento: 'Restaurante' },
    { data: '28/03', descricao: 'iFood tarde da noite', valor: 62.00, categoria: 'alimentação', estabelecimento: 'iFood' },
  ],
};

// Totais por categoria para o mês mais recente (Março 2025)
export const totalPorCategoria = {
  'alimentação': 769.00,
  'compras-online': 399.90,
  'lazer': 195.00,
  'assinaturas': 61.80,
  'transporte': 52.30,
  'saúde': 45.00,
  'outros': 0,
};

export const totalMes = 1523.00; // gasto no cartão em março
