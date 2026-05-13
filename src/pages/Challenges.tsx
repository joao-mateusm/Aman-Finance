import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { useProfile } from '../context/ProfileContext';
import { useGeminiDesafios } from '../hooks/useGeminiDesafios';

export function Challenges() {
  const navigate = useNavigate();
  const { profile, acceptChallenge, progressChallenge } = useProfile();

  const fatura = profile.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
  const faturaTotalCategorizada = fatura.alimentacao + fatura.transporte + fatura.moradia + fatura.assinaturas + fatura.outros + (fatura.saude || 0) + (fatura.educacao || 0) + (fatura.viagens || 0) + (fatura.comprasOnline || 0) + (fatura.lazer || 0);
  
  const alimentacaoFixaEfetiva = Math.max(0, profile.gastos.alimentacao - (profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao));
  const gastoAlimentacaoEfetivo = alimentacaoFixaEfetiva + (fatura.alimentacao || 0);
  
  const transporteFixoEfetivo = Math.max(0, profile.gastos.transporte - profile.beneficios.valeTransporte);
  const gastoTransporteEfetivo = transporteFixoEfetivo + (fatura.transporte || 0);
  const gastoMoradiaEfetivo = profile.gastos.moradia + fatura.moradia;
  const gastoAssinaturasEfetivo = profile.gastos.assinaturas + fatura.assinaturas;
  const gastoOutrosEfetivo = profile.gastos.outros + fatura.outros;
  const gastoViagensEfetivo = fatura.viagens || 0;
  const gastoSaudeEfetivo = fatura.saude || 0;
  const gastoEducacaoEfetivo = fatura.educacao || 0;
  const gastoComprasOnlineEfetivo = fatura.comprasOnline || 0;
  const gastoLazerEfetivo = fatura.lazer || 0;
  
  const totalGastoEfetivo = 
    gastoMoradiaEfetivo + 
    gastoAlimentacaoEfetivo + 
    gastoTransporteEfetivo + 
    gastoAssinaturasEfetivo + 
    gastoOutrosEfetivo +
    gastoViagensEfetivo +
    gastoSaudeEfetivo +
    gastoEducacaoEfetivo +
    gastoComprasOnlineEfetivo +
    gastoLazerEfetivo;

  const gastosObj = React.useMemo(() => ({
    moradia: gastoMoradiaEfetivo,
    alimentacao: gastoAlimentacaoEfetivo,
    transporte: gastoTransporteEfetivo,
    assinaturas: gastoAssinaturasEfetivo,
    viagens: gastoViagensEfetivo,
    saude: gastoSaudeEfetivo,
    educacao: gastoEducacaoEfetivo,
    comprasOnline: gastoComprasOnlineEfetivo,
    lazer: gastoLazerEfetivo,
    outros: gastoOutrosEfetivo
  }), [gastoMoradiaEfetivo, gastoAlimentacaoEfetivo, gastoTransporteEfetivo, gastoAssinaturasEfetivo, gastoViagensEfetivo, gastoSaudeEfetivo, gastoEducacaoEfetivo, gastoComprasOnlineEfetivo, gastoLazerEfetivo, gastoOutrosEfetivo]);

  const { desafios, isLoading } = useGeminiDesafios(profile, gastosObj, totalGastoEfetivo);

  const [reflectionModal, setReflectionModal] = React.useState<{id: string, title: string, reward: number, stages: number} | null>(null);

  const handleRegisterProgress = (id: string, title: string, reward: number, stages: number) => {
    setReflectionModal({ id, title, reward, stages });
  };

  const submitReflection = (level: 'success' | 'almost' | 'fail') => {
    if (reflectionModal) {
      progressChallenge(reflectionModal.id, reflectionModal.reward, reflectionModal.title, reflectionModal.stages, level);
      setReflectionModal(null);
    }
  };

  const gami = profile.gamification || { activeChallenges: [], completedChallenges: [], xp: 0, level: 1, streak: 0, lastActiveDate: '' };

  const xpToNextLevel = gami.level * 100;
  const progressToNextLevel = (gami.xp % 100) / 100;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-6 pb-4 animate-slide-down">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-secondary">Missões</h1>
            <p className="text-sm text-muted-foreground">Crie hábitos financeiros</p>
          </div>
          <button 
            onClick={() => navigate('/challenges/history')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <Trophy size={20} />
          </button>
        </header>

        <div className="flex justify-center mb-4 animate-slide-down" style={{ animationDelay: '0.05s' }}>
          <span className="bg-primary/10 text-primary text-xs font-bold rounded-full px-3 py-1 flex items-center gap-1">
            <span>⭐</span> Nível {gami.level} • {gami.xp} XP
          </span>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-24">
          {/* Level Progress Card */}
          <div className="mx-5 p-4 rounded-2xl bg-primary text-primary-foreground animate-pop-in">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold">Progresso do Nível</h3>
              <span className="text-xs font-bold">🔥 {gami.streak} dias</span>
            </div>
            <div className="w-full h-2 bg-primary-foreground/20 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-primary-foreground rounded-full transition-all duration-1000 ease-out" style={{ width: `${progressToNextLevel * 100}%` }} />
            </div>
            <p className="text-xs opacity-80">Faltam {xpToNextLevel - (gami.xp % 100)} XP para o Nível {gami.level + 1}</p>
          </div>

          {/* Missões Disponíveis */}
          <div className="mx-5 mt-6 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Missões Disponíveis</h2>
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-4 rounded-2xl bg-muted/50 border border-border animate-pulse h-24"></div>
              ) : (
                desafios.map((challenge, idx) => {
                  const isCompleted = gami.completedChallenges.includes(challenge.id);
                  const isAccepted = gami.activeChallenges.includes(challenge.id);
                  const progress = gami.challengeProgress?.[challenge.id];
                  const xpReward = challenge.tipo === 'diario' ? 50 : 150;
                  const totalStages = challenge.totalStages || 1;
                  const currentStage = progress?.currentStage || 0;
                  const pct = totalStages > 0 ? (currentStage / totalStages) * 100 : 0;
                  
                  const today = new Date().toISOString().split('T')[0];
                  const canProgress = progress?.lastUpdate !== today;

                  return (
                    <div key={challenge.id || idx} className={`p-4 rounded-2xl border flex flex-col gap-3 relative overflow-hidden transition-colors ${
                      isCompleted ? 'bg-success/5 border-success/20' :
                      isAccepted ? 'bg-primary/5 border-primary/30' :
                      'bg-card border-border hover:border-primary/30'
                    }`}>
                      {challenge.tipo === 'diario' && !isCompleted && (
                        <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[9px] font-bold px-2 py-1 rounded-bl-lg">
                          MISSÃO DO DIA
                        </div>
                      )}
                      <div className="flex items-start justify-between mt-1">
                        <div>
                          <h3 className="font-bold text-sm text-secondary leading-tight mb-1">{challenge.title}</h3>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap uppercase ${
                              challenge.difficulty === 'easy' ? 'bg-success/10 text-success' :
                              challenge.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-600' :
                              'bg-destructive/10 text-destructive'
                            }`}>
                              {challenge.difficulty === 'easy' ? 'Fácil' : challenge.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                            </span>
                            {challenge.impactoEstimado && (
                              <span className="text-[10px] font-bold text-success flex items-center gap-1">
                                <TrendingUp size={10} /> +{challenge.impactoEstimado} pro objetivo
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{challenge.description}</p>
                      
                      {isAccepted && !isCompleted && (
                        <div className="mt-1">
                          <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground mb-1.5">
                            <span>Progresso</span>
                            <span>{currentStage}/{Math.max(2, totalStages)}</span>
                          </div>
                          <div className="h-1.5 bg-border rounded-full overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${Math.max(0, (currentStage / Math.max(2, totalStages)) * 100)}%` }} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-1 pt-3 border-t border-border/50">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="text-primary">+{xpReward} XP</span>
                        </div>
                        
                        {isCompleted ? (
                          <span className="text-xs font-bold text-success flex items-center gap-1">
                            <CheckCircle2 size={14} /> Feito
                          </span>
                        ) : isAccepted ? (
                          <div className="flex flex-col items-end">
                            <button 
                              onClick={() => handleRegisterProgress(challenge.id, challenge.title, xpReward, Math.max(2, totalStages))}
                              disabled={!canProgress}
                              className="bg-primary text-primary-foreground rounded-xl text-[11px] font-bold px-4 py-2 hover:bg-primary/90 active:scale-95 transition-transform shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {canProgress ? 'Registrar Progresso' : 'Progresso Salvo'}
                            </button>
                            {!canProgress && (
                              <span className="text-[9px] text-muted-foreground mt-1">Volte amanhã</span>
                            )}
                          </div>
                        ) : (
                          <button 
                            onClick={() => acceptChallenge(challenge.id, Math.max(2, totalStages))}
                            className="bg-muted text-foreground rounded-xl text-[11px] font-bold px-4 py-2 active:scale-95 transition-transform shadow-sm"
                          >
                            Aceitar Missão
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        <BottomNav />

        {/* Reflection Modal */}
        {reflectionModal && (
          <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-xl border border-border animate-in zoom-in-95 duration-200">
              <h3 className="text-xl font-bold text-center mb-2">Como foi seu comportamento hoje?</h3>
              <p className="text-sm text-center text-muted-foreground mb-6">Seja sincero com você mesmo sobre o desafio: <br/><strong className="text-foreground">{reflectionModal.title}</strong></p>
              
              <div className="space-y-3">
                <button 
                  onClick={() => submitReflection('success')}
                  className="w-full p-4 rounded-xl border border-success/30 bg-success/5 hover:bg-success/10 text-success flex items-center justify-between transition-colors active:scale-95"
                >
                  <span className="font-bold">✅ Cumpri o desafio!</span>
                  <span className="text-xs opacity-80">Ótimo</span>
                </button>
                
                <button 
                  onClick={() => submitReflection('almost')}
                  className="w-full p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 text-amber-600 flex items-center justify-between transition-colors active:scale-95"
                >
                  <span className="font-bold">⚠️ Quase falhei</span>
                  <span className="text-xs opacity-80">Foi difícil</span>
                </button>
                
                <button 
                  onClick={() => submitReflection('fail')}
                  className="w-full p-4 rounded-xl border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 text-destructive flex items-center justify-between transition-colors active:scale-95"
                >
                  <span className="font-bold">❌ Não consegui hoje</span>
                  <span className="text-xs opacity-80">Tudo bem</span>
                </button>
              </div>
              
              <button 
                onClick={() => setReflectionModal(null)}
                className="w-full mt-4 p-3 rounded-xl text-muted-foreground hover:bg-muted text-sm font-bold transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
