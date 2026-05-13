import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Target, Trophy, Zap, Wallet } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { FinnMascot } from '../components/FinnMascot';

export function MonthlyReport() {
  const navigate = useNavigate();
  const { mes } = useParams();
  const { profile } = useProfile();

  // Mock data for the report
  const monthName = mes ? new Date(2024, parseInt(mes) - 1, 1).toLocaleString('pt-BR', { month: 'long' }) : 'Março';
  const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  
  const totalGasto = profile.mediaGastosMensais;
  const orcamento = profile.rendaMensal * 0.7; // Exemplo: 70% da renda
  const isOverBudget = totalGasto > orcamento;
  const totalGuardado = profile.rendaMensal - totalGasto;
  
  const scoreDiff = profile.scoreSaude - (profile.scoreAnterior || profile.scoreSaude);
  
  let finnExpression: "celebrating" | "happy" | "worried" = "happy";
  let finnMessage = "Mês consistente! Mantenha o ritmo 💪";
  
  if (scoreDiff > 0) {
    finnExpression = "celebrating";
    finnMessage = `Você melhorou! Score +${scoreDiff} em relação ao mês anterior 🎉`;
  } else if (scoreDiff < 0) {
    finnExpression = "worried";
    finnMessage = "Mês difícil, mas estou aqui pra ajudar. Que tal um desafio novo? 🤝";
  }

  // Mock categories for pie chart
  const categories = [
    { name: 'Moradia', value: 35, color: '#3b82f6' }, // blue-500
    { name: 'Alimentação', value: 25, color: '#f59e0b' }, // amber-500
    { name: 'Transporte', value: 15, color: '#10b981' }, // emerald-500
    { name: 'Lazer', value: 15, color: '#8b5cf6' }, // violet-500
    { name: 'Outros', value: 10, color: '#94a3b8' }, // slate-400
  ];

  // Calculate conic-gradient string
  let currentAngle = 0;
  const gradientString = categories.map(cat => {
    const startAngle = currentAngle;
    const endAngle = currentAngle + (cat.value / 100) * 360;
    currentAngle = endAngle;
    return `${cat.color} ${startAngle}deg ${endAngle}deg`;
  }).join(', ');

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 animate-slide-down border-b border-border">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 flex items-center gap-2">
            <h1 className="text-lg font-bold text-secondary leading-tight">Relatório de {capitalizedMonth}</h1>
            <span className="bg-primary/10 text-primary text-[10px] font-bold rounded-full px-2 py-0.5">
              Novo
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-8 px-5">
          
          {/* Finn Insight */}
          <section className="mt-6 animate-pop-in">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 flex gap-4 items-center">
              <div className="shrink-0">
                <FinnMascot expression={finnExpression} size={48} animate={true} hideBubble={true} />
              </div>
              <p className="text-sm font-medium text-secondary leading-snug">
                {finnMessage}
              </p>
            </div>
          </section>

          {/* Scorecard */}
          <section className="mt-6 animate-pop-in" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-sm font-bold text-secondary mb-3">Resumo do mês</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-4 rounded-xl border shadow-sm ${isOverBudget ? 'bg-destructive/5 border-destructive/20' : 'bg-success/5 border-success/20'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${isOverBudget ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}>
                  <Wallet size={16} />
                </div>
                <p className="text-[10px] text-muted-foreground font-medium mb-0.5">Total Gasto</p>
                <p className={`text-sm font-bold ${isOverBudget ? 'text-destructive' : 'text-success'}`}>
                  R$ {totalGasto.toLocaleString('pt-BR')}
                </p>
                <p className="text-[9px] text-muted-foreground mt-1">
                  Meta: R$ {orcamento.toLocaleString('pt-BR')}
                </p>
              </div>
              
              <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                  <Target size={16} />
                </div>
                <p className="text-[10px] text-muted-foreground font-medium mb-0.5">Total Guardado</p>
                <p className="text-sm font-bold text-foreground">
                  R$ {totalGuardado.toLocaleString('pt-BR')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center mb-2">
                  <Trophy size={16} />
                </div>
                <p className="text-[10px] text-muted-foreground font-medium mb-0.5">Desafios Feitos</p>
                <p className="text-sm font-bold text-foreground">4</p>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-500 flex items-center justify-center mb-2">
                  <Zap size={16} />
                </div>
                <p className="text-[10px] text-muted-foreground font-medium mb-0.5">XP Ganho</p>
                <p className="text-sm font-bold text-foreground">+120 XP</p>
              </div>
            </div>
          </section>

          {/* Gráfico de Pizza */}
          <section className="mt-8 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-sm font-bold text-secondary mb-4">Para onde foi seu dinheiro</h3>
            <div className="flex items-center gap-6">
              <div className="shrink-0 relative">
                <div 
                  style={{ 
                    background: `conic-gradient(${gradientString})`, 
                    borderRadius: '50%', 
                    width: 120, 
                    height: 120 
                  }} 
                  className="shadow-inner"
                />
                <div className="absolute inset-0 m-auto w-16 h-16 bg-card rounded-full shadow-sm flex items-center justify-center">
                  <span className="text-xs font-bold text-muted-foreground">100%</span>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {categories.map(cat => (
                  <div key={cat.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-muted-foreground">{cat.name}</span>
                    </div>
                    <span className="font-bold text-secondary">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Action Button */}
          <section className="mt-10 animate-pop-in" style={{ animationDelay: '0.3s' }}>
            <button 
              onClick={() => navigate('/challenges')}
              className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Começar próximo mês bem <ArrowRight size={18} />
            </button>
          </section>

        </div>
      </div>
    </div>
  );
}
