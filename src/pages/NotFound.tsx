import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border animate-slide-down">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-secondary leading-tight">Página não encontrada</h1>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-pop-in">
          <FinnMascot expression="worried" size={120} message="Página não encontrada 😢" animate={true} className="my-4" />
          <h2 className="text-2xl font-bold text-secondary mt-4 mb-2">Ops!</h2>
          <p className="text-muted-foreground mb-8">
            Parece que você se perdeu no caminho. Vamos voltar para onde estávamos?
          </p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full py-4 rounded-2xl font-bold text-sm bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            Voltar para o Início
          </button>
        </div>
      </div>
    </div>
  );
}
