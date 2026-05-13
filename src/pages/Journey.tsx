import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, Lock } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';

const CHECKPOINTS = [
  { id: 1, emoji: '📚', name: 'O que é educação financeira?', status: 'complete', description: 'Conceitos básicos para começar' },
  { id: 2, emoji: '📊', name: 'Entendendo seus gastos', status: 'complete', description: 'Para onde vai seu dinheiro' },
  { id: 3, emoji: '🍔', name: 'Gastos invisíveis', status: 'current', description: 'Quanto o iFood custa do seu apê?' },
  { id: 4, emoji: '🏦', name: 'Reserva para entrada', status: 'locked', description: 'Construindo seu primeiro montante' },
  { id: 5, emoji: '🔑', name: 'Financiamento imobiliário', status: 'locked', description: 'O que ninguém te conta' },
  { id: 6, emoji: '📈', name: 'Investindo a reserva', status: 'locked', description: 'Fazendo o dinheiro render enquanto aguarda' },
];

export function Journey() {
  const navigate = useNavigate();
  const { profile } = useProfile();

  const totalGastos = 
    profile.gastos.moradia + 
    profile.gastos.alimentacao + 
    profile.gastos.transporte + 
    profile.gastos.assinaturas + 
    profile.gastos.outros;

  const poupancaMensal = Math.max(0, profile.rendaMensal - totalGastos);
  const faltaParaMeta = Math.max(0, profile.valorObjetivo - profile.reservaFinanceira);
  const percentualMeta = profile.valorObjetivo > 0 ? Math.round((profile.reservaFinanceira / profile.valorObjetivo) * 100) : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        {/* Header */}
        <header className="flex items-center justify-between p-5 pb-2 animate-slide-down">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-lg font-bold text-secondary">Sua Jornada</h1>
            <p className="text-xs font-semibold text-primary">Meta: {profile.objetivoFinanceiro}</p>
          </div>
          <div className="w-9" /> {/* Spacer for centering */}
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-6">
          {/* Status Card */}
          <div className="mx-5 mt-4 p-4 rounded-2xl bg-primary/5 border border-primary/15 animate-pop-in">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-secondary">📍 Progresso da Jornada</span>
              <span className="text-sm font-bold text-primary">{percentualMeta}%</span>
            </div>
            <div className="w-full h-2 bg-primary/20 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentualMeta}%` }} />
            </div>
            <p className="text-sm text-muted-foreground">
              Faltam <strong className="text-foreground">{formatCurrency(faltaParaMeta)}</strong> para completar sua meta
            </p>
          </div>

          {/* Timeline */}
          <div className="mx-5 mt-4 p-5 rounded-2xl bg-muted/50 border border-border animate-pop-in" style={{ animationDelay: '0.1s' }}>
            {CHECKPOINTS.map((cp, index) => (
              <div key={cp.id} className="relative">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      cp.status === 'complete' ? 'bg-success/10 border-2 border-success text-success shadow-sm' :
                      cp.status === 'current' ? 'bg-primary/10 border-2 border-primary text-primary shadow-sm' :
                      'bg-muted border-2 border-border opacity-40 text-muted-foreground'
                    }`}>
                      {cp.status === 'complete' && <CheckCircle2 size={20} />}
                      {cp.status === 'current' && <MapPin size={20} />}
                      {cp.status === 'locked' && <Lock size={20} />}
                    </div>
                    {index < CHECKPOINTS.length - 1 && (
                      <div className={`w-0.5 h-10 ${cp.status === 'complete' ? 'bg-success/40' : 'bg-border'}`} />
                    )}
                  </div>
                  <div className="pt-1 pb-6">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cp.emoji}</span>
                      <h3 className={`font-bold ${cp.status === 'locked' ? 'text-muted-foreground' : 'text-secondary'}`}>
                        {cp.name}
                      </h3>
                    </div>
                    <p className={`text-sm mt-1 ${cp.status === 'locked' ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>
                      {cp.description}
                    </p>
                    {cp.status === 'current' && (
                      <span className="inline-block text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full mt-2">
                        você está aqui
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Next Milestone */}
          <div className="mx-5 mt-4 p-4 rounded-2xl bg-card border-2 border-primary/20 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-bold text-secondary mb-1">🎯 Avance rumo a: {profile.objetivoFinanceiro}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Guarde <strong className="text-foreground">{formatCurrency(poupancaMensal)}</strong> este mês para avançar.
            </p>
            <button 
              onClick={() => navigate('/challenges')}
              className="w-full h-10 flex items-center justify-center bg-primary/5 border border-primary/15 rounded-xl text-sm font-bold text-primary hover:bg-primary/10 transition-colors active:scale-95"
            >
              Ver desafios disponíveis →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
