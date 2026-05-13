import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, MapPin, RefreshCw } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';
import { useGeminiKnowledge } from '../hooks/useGeminiKnowledge';

export function Knowledge() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { trilha, isLoading, refreshTrilha } = useGeminiKnowledge(profile);

  const xpAtual = profile.gamification?.xp || 0;

  // Status now depends on profile XP and completedChallenges logic
  const getLessonStatus = (id: string, requiredLevel: number) => {
    const isCompleted = profile.gamification?.completedChallenges?.includes(id);
    if (isCompleted) return 'complete';

    const currentLevel = profile.gamification?.level || 1;
    if (currentLevel >= requiredLevel) return 'unlocked';
    
    return 'level-locked';
  };

  const getLevel = (xp: number) => {
    if (xp >= 1000) return 5;
    if (xp >= 600) return 4;
    if (xp >= 300) return 3;
    if (xp >= 100) return 2;
    return 1;
  };

  const getLevelName = (level: number) => {
    switch (level) {
      case 1: return 'Iniciante';
      case 2: return 'Poupador Iniciante 🌱';
      case 3: return 'Investidor Curioso 📈';
      case 4: return 'Estrategista 🎯';
      case 5: return 'Mestre das Finanças 👑';
      default: return 'Iniciante';
    }
  };

  const currentLevel = getLevel(xpAtual);
  const nextLevelXp = currentLevel === 1 ? 100 : currentLevel === 2 ? 300 : currentLevel === 3 ? 600 : currentLevel === 4 ? 1000 : 2000;
  const progressPercent = Math.min(100, (xpAtual / nextLevelXp) * 100);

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
          <div className="flex-1">
            <h1 className="text-lg font-bold text-secondary leading-tight">Trilha de Conhecimento</h1>
            <p className="text-xs text-primary font-semibold">Exclusiva para o seu objetivo 🎯</p>
          </div>
          <button 
            onClick={() => refreshTrilha()}
            disabled={isLoading}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-muted-foreground disabled:opacity-50 shrink-0"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-24">
          {/* Progress Card */}
          <div className="mx-5 mt-2 p-4 rounded-2xl bg-primary text-primary-foreground flex items-center justify-between animate-pop-in">
            <div className="flex-1">
              <h2 className="font-bold text-sm mb-2">Nível {currentLevel} — {getLevelName(currentLevel)}</h2>
              <div className="w-full h-2 bg-primary-foreground/20 rounded-full overflow-hidden mb-1">
                <div className="h-full bg-primary-foreground rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }} />
              </div>
              <p className="text-[10px] font-medium opacity-90">{xpAtual} / {nextLevelXp} XP para o próximo nível</p>
            </div>
            <div className="shrink-0 ml-4">
              <FinnMascot size={40} expression="happy" animate={false} hideBubble />
            </div>
          </div>

          {/* Chapters List */}
          <div className="mx-5 mt-6 flex flex-col gap-3">
            {isLoading ? (
               <div className="text-center p-8 opacity-50 flex flex-col items-center gap-4">
                 <RefreshCw size={24} className="animate-spin text-primary" />
                 <p className="text-sm font-medium">Desenhando sua trilha personalizada com as melhores estratégias...</p>
               </div>
            ) : TrilhasList(trilha, getLessonStatus, navigate, currentLevel)}
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}

function TrilhasList(trilha: any[], getLessonStatus: Function, navigate: Function, currentLevel: number) {
  return trilha.map((lesson, index) => {
    const status = getLessonStatus(lesson.id, lesson.requiredLevel);
    const isClickable = status === 'complete' || status === 'unlocked';
    
    return (
      <div 
        key={lesson.id}
        onClick={() => isClickable && navigate(`/knowledge/${lesson.id}`)}
        className={`p-4 rounded-2xl border animate-pop-in ${
          status === 'level-locked' ? 'border-2 border-dashed border-primary/30 bg-primary/5 opacity-80 cursor-not-allowed' :
          status === 'complete' ? 'bg-card border-success/30 cursor-pointer hover:border-success/50' :
          status === 'unlocked' ? 'bg-card border-primary/30 cursor-pointer shadow-md shadow-primary/5 hover:border-primary/50' :
          'bg-card border-border opacity-50'
        } transition-all relative overflow-hidden`}
        style={{ animationDelay: `${0.1 + index * 0.05}s` }}
      >
        <div className="flex items-start justify-between gap-3 mb-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 ${status === 'level-locked' ? 'bg-muted opacity-50 grayscale' : 'bg-primary/10'}`}>
              {status === 'complete' ? '✅' : status === 'level-locked' ? '🔒' : '💡'}
            </div>
            <div>
              <h3 className="font-bold text-sm text-secondary leading-tight mb-1 pr-2">{lesson.titulo}</h3>
              <span className="bg-primary/10 text-primary text-[10px] font-bold rounded-full px-2 py-0.5 inline-block">
                {lesson.xp} XP
              </span>
            </div>
          </div>
        </div>

        {status === 'level-locked' && (
          <div className="text-xs text-primary/80 font-bold mb-2 relative z-10">
            🔓 Desbloqueie no Nível {lesson.requiredLevel}
          </div>
        )}

        {isClickable && (
          <div className="mt-3 pt-3 border-t border-border relative z-10">
            <p className="text-xs font-medium text-muted-foreground line-clamp-2">
              "{lesson.exemploPratico}"
            </p>
          </div>
        )}
      </div>
    );
  });
}
