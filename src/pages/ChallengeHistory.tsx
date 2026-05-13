import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Flame, CheckCircle2 } from 'lucide-react';

export function ChallengeHistory() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-6 pb-4 animate-slide-down">
          <button 
            onClick={() => navigate('/challenges')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-lg font-bold text-secondary">Histórico</h1>
          </div>
          <div className="p-2 rounded-xl bg-yellow-100 text-yellow-600">
            <Trophy size={20} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-24">
          {/* Quick Stats */}
          <div className="mx-5 mt-2 grid grid-cols-3 gap-2 animate-pop-in">
            <div className="p-3 rounded-2xl bg-muted/50 border border-border flex flex-col items-center justify-center text-center">
              <span className="text-xl mb-1">🏆</span>
              <span className="text-xs font-bold text-secondary">12 Concluídos</span>
            </div>
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-center">
              <span className="text-xl mb-1">⚡</span>
              <span className="text-xs font-bold text-primary">860 XP Total</span>
            </div>
            <div className="p-3 rounded-2xl bg-orange-100 border border-orange-200 flex flex-col items-center justify-center text-center">
              <span className="text-xl mb-1 text-orange-500"><Flame size={20} /></span>
              <span className="text-xs font-bold text-orange-600">5 dias de streak</span>
            </div>
          </div>

          {/* History List */}
          <div className="mx-5 mt-6 animate-slide-left" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Semana passada</h2>
            <div className="space-y-3">
              {[
                { emoji: '🍔', title: 'Fim de semana sem delivery', xp: 150, date: '16 Mar' },
                { emoji: '📝', title: 'Registrar 10 gastos', xp: 100, date: '14 Mar' },
                { emoji: '🛒', title: 'Mercado com lista', xp: 80, date: '12 Mar' },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{item.emoji}</span>
                      <h3 className="font-bold text-sm text-secondary leading-tight">{item.title}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">{item.date}</span>
                  </div>
                  <span className="text-xs font-bold text-success">+{item.xp} XP</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-5 mt-6 animate-slide-left" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Março (Início)</h2>
            <div className="space-y-3">
              {[
                { emoji: '💸', title: 'Cortar 1 assinatura', xp: 200, date: '05 Mar' },
                { emoji: '🎯', title: 'Definir primeira meta', xp: 50, date: '02 Mar' },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{item.emoji}</span>
                      <h3 className="font-bold text-sm text-secondary leading-tight">{item.title}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">{item.date}</span>
                  </div>
                  <span className="text-xs font-bold text-success">+{item.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
