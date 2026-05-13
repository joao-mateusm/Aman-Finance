import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';

export function ChallengeDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [showOverlay, setShowOverlay] = useState(false);

  const handleRegisterProgress = () => {
    setShowOverlay(true);
    setTimeout(() => {
      setShowOverlay(false);
      navigate('/challenges');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border animate-slide-down">
          <button 
            onClick={() => navigate('/challenges')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-sm font-bold text-secondary leading-tight line-clamp-1">3 dias sem delivery</h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-24 px-5 pt-6">
          {/* Emoji & Title */}
          <div className="flex flex-col items-center text-center mb-8 animate-pop-in">
            <div className="text-[80px] leading-none mb-4">🍔</div>
            <h2 className="text-2xl font-bold text-secondary mb-2">3 dias sem delivery</h2>
            <p className="text-sm text-muted-foreground">
              Economize preparando suas próprias refeições e evite pedir comida por 3 dias seguidos.
            </p>
          </div>

          {/* Progress */}
          <div className="mb-8 animate-slide-left" style={{ animationDelay: '0.1s' }}>
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm font-bold text-secondary">Dia 2 de 3</span>
              <span className="bg-primary/10 text-primary text-xs font-bold rounded-full px-2 py-0.5">
                120 XP
              </span>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden mb-2">
              <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: '66%' }} />
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
              <Clock size={14} />
              <span>Termina em 2 dias</span>
            </div>
          </div>

          {/* Rules */}
          <div className="mb-8 animate-slide-left" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Regras do desafio</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-success shrink-0 mt-0.5" />
                <span className="text-sm text-secondary">Não pedir comida em aplicativos de delivery.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-success shrink-0 mt-0.5" />
                <span className="text-sm text-secondary">Idas ao supermercado são permitidas.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-success shrink-0 mt-0.5" />
                <span className="text-sm text-secondary">Registrar o progresso diariamente.</span>
              </li>
            </ul>
          </div>

          {/* Finn Motivational */}
          <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-primary/5 border border-primary/10 animate-pop-in my-4" style={{ animationDelay: '0.3s' }}>
            <FinnMascot expression="excited" size={64} message="Você consegue! Falta pouco 💪" animate={true} />
          </div>

          {/* Action Button */}
          <div className="mt-8 animate-pop-in" style={{ animationDelay: '0.4s' }}>
            <button 
              onClick={handleRegisterProgress}
              className="w-full py-4 rounded-2xl font-bold text-sm bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Registrar progresso de hoje
            </button>
          </div>
        </div>

        {/* Success Overlay */}
        {showOverlay && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div className="bg-card p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-pop-in border border-border">
              <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 size={40} className="text-success" />
              </div>
              <h2 className="text-2xl font-bold text-secondary mb-2">Progresso Salvo!</h2>
              <p className="text-muted-foreground text-center mb-6">
                Continue assim para completar o desafio.
              </p>
              <div className="bg-primary/10 text-primary font-bold text-xl px-6 py-2 rounded-full">
                +40 XP
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
