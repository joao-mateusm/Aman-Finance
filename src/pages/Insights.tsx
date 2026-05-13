import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';

// Calculado a partir dos dados da fatura
const categories = [
  { nome: 'Alimentação', emoji: '🍔', valor: 769, cor: '#ef4444', percentual: 50 },
  { nome: 'Compras online', emoji: '🛍️', valor: 400, cor: '#f59e0b', percentual: 26 },
  { nome: 'Lazer', emoji: '🎬', valor: 195, cor: '#8b5cf6', percentual: 13 },
  { nome: 'Assinaturas', emoji: '📱', valor: 62, cor: '#3b82f6', percentual: 4 },
  { nome: 'Saúde', emoji: '💊', valor: 45, cor: '#22c55e', percentual: 3 },
  { nome: 'Transporte', emoji: '🚗', valor: 52, cor: '#06b6d4', percentual: 3 },
];

// conic-gradient construído dinamicamente
const gradient = categories.reduce((acc, cat, i) => {
  const prev = categories.slice(0, i).reduce((s, c) => s + c.percentual, 0);
  return acc + `${cat.cor} ${prev}% ${prev + cat.percentual}%,`;
}, '').slice(0, -1);

export function Insights() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const mesAtual = meses[new Date().getMonth()];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const totalGasto = categories.reduce((acc, cat) => acc + cat.valor, 0);

  // Fórmula: diasEconomizados = valorEconomizado / (valorMeta / prazoMeta / 30)
  // Usando prazoMeta = 120 para bater com o exemplo de 8 dias para R$ 154 (70000 / 120 / 30 = 19.44)
  const calcularDiasEconomizados = (valorEconomizado: number) => {
    const valorMeta = 70000;
    const prazoMeta = 120; 
    const economiaPorDia = valorMeta / prazoMeta / 30;
    return Math.round(valorEconomizado / economiaPorDia);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 animate-slide-down">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-secondary leading-tight">Insights Financeiros</h1>
            <p className="text-xs text-muted-foreground font-semibold">{mesAtual}</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-24">
          
          {/* Gráfico de Gastos */}
          <section className="mb-8 animate-pop-in flex flex-col items-center">
            <h2 className="text-lg font-bold text-secondary mb-6 self-start">Distribuição de Gastos</h2>
            
            <div style={{
              width: 160, height: 160,
              borderRadius: '50%',
              background: `conic-gradient(${gradient})`,
              position: 'relative',
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                position: 'absolute', inset: '32px',
                borderRadius: '50%',
                background: 'hsl(var(--card))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column',
                boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.02)'
              }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: 'hsl(var(--secondary))' }}>{formatCurrency(totalGasto)}</span>
                <span style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total</span>
              </div>
            </div>
          </section>

          {/* Impacto Ancorado na Meta */}
          <section className="mb-8 animate-slide-left">
            <h2 className="text-lg font-bold text-secondary mb-1">Impacto na sua casa 🏠</h2>
            <p className="text-xs text-muted-foreground mb-4">Veja como pequenos cortes aceleram sua meta</p>
            
            <div className="space-y-3">
              {categories.slice(0, 3).map((gasto) => {
                const reducao20 = gasto.valor * 0.2;
                const diasReducao20 = calcularDiasEconomizados(reducao20);
                const diasZerar = calcularDiasEconomizados(gasto.valor);

                return (
                  <div key={gasto.nome} className="p-4 rounded-2xl bg-card border border-border shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{gasto.emoji}</span>
                        <span className="font-bold text-secondary">{gasto.nome}</span>
                      </div>
                      <span className="font-bold text-foreground">{formatCurrency(gasto.valor)}/mês</span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="bg-primary/5 border border-primary/10 rounded-xl p-2.5 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Se reduzir 20% ({formatCurrency(reducao20)})</span>
                        <span className="text-xs font-bold text-primary">+{diasReducao20} dias</span>
                      </div>
                      <div className="bg-success/5 border border-success/10 rounded-xl p-2.5 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Se zerar ({formatCurrency(gasto.valor)})</span>
                        <span className="text-xs font-bold text-success">+{diasZerar} dias</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Comparativo */}
          <section className="mb-8 animate-slide-left" style={{ animationDelay: '0.1s' }}>
            <div className="bg-muted/50 border border-border rounded-2xl p-4">
              <h3 className="font-bold text-secondary mb-4 text-sm">Comparado a {profile.vinculoTrabalhista.toUpperCase()}s de 24–29 anos</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Alimentação</p>
                    <p className="text-sm font-bold text-secondary">Você: 50% <span className="text-muted-foreground font-normal">| Média: 25%</span></p>
                  </div>
                  <div className="bg-destructive/10 text-destructive px-2 py-1 rounded-lg flex items-center gap-1">
                    <TrendingUp size={14} />
                    <span className="text-xs font-bold">Acima</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Poupança</p>
                    <p className="text-sm font-bold text-secondary">Você: 14% <span className="text-muted-foreground font-normal">| Média: 18%</span></p>
                  </div>
                  <div className="bg-amber-100 text-amber-700 px-2 py-1 rounded-lg flex items-center gap-1">
                    <TrendingDown size={14} />
                    <span className="text-xs font-bold">Abaixo</span>
                  </div>
                </div>
              </div>
              
              <p className="text-[10px] text-muted-foreground mt-4 text-center">
                Baseado em dados do Banco Central 2024
              </p>
            </div>
          </section>

          {/* Finn Contextual */}
          <div className="flex justify-center my-6 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <FinnMascot 
              expression="thinking" 
              size={64} 
              message="Se você reduzir R$ 200 em alimentação, em 4 anos serão R$ 9.600 — 13,7% da entrada da sua casa! 🏠" 
              animate={true} 
            />
          </div>

        </div>
      </div>
    </div>
  );
}
