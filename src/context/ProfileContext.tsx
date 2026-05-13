import React, { createContext, useContext, useState, ReactNode } from 'react';
import { UserProfile, defaultProfile, NivelFinanceiro } from '../lib/userProfile';

interface ProfileContextType {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  acceptChallenge: (challengeId: string, totalStages: number) => void;
  progressChallenge: (challengeId: string, xpReward: number, title: string, passedTotalStages: number, level: 'success' | 'almost' | 'fail') => void;
  completeChallenge: (challengeId: string, xpReward: number, title: string) => void;
  completarDesafio: (xp: number, titulo: string) => void;
  recalcularScore: () => void;
  atualizarPerfil: (partial: Partial<UserProfile>) => void;
  resetProfile: () => void;
  atualizarStreakDiario: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

function calcularScore(profile: UserProfile): number {
  let score = 50;
  
  const fatura = profile.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
  
  const alimentacaoTotal = profile.gastos.alimentacao + (fatura.alimentacao || 0);
  const transporteTotal = profile.gastos.transporte + (fatura.transporte || 0);
  const moradiaTotal = profile.gastos.moradia + (fatura.moradia || 0);
  const assinaturasTotal = profile.gastos.assinaturas + (fatura.assinaturas || 0);
  const outrosTotal = profile.gastos.outros + (fatura.outros || 0) + (fatura.saude || 0) + (fatura.educacao || 0) + (fatura.viagens || 0) + (fatura.comprasOnline || 0) + (fatura.lazer || 0);

  // Calcula gastos efetivos descontando os benefícios apenas dos gastos fixos (o que sai do bolso do usuário)
  const alimentacaoFixaEfetiva = Math.max(0, profile.gastos.alimentacao - (profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao));
  const gastoAlimentacaoEfetivo = alimentacaoFixaEfetiva + (fatura.alimentacao || 0);

  const transporteFixoEfetivo = Math.max(0, profile.gastos.transporte - profile.beneficios.valeTransporte);
  const gastoTransporteEfetivo = transporteFixoEfetivo + (fatura.transporte || 0);
  
  const totalGastosEfetivos = 
    moradiaTotal + 
    gastoAlimentacaoEfetivo + 
    gastoTransporteEfetivo + 
    assinaturasTotal + 
    outrosTotal;

  const taxaPoupanca = profile.rendaMensal > 0 ? (profile.rendaMensal - totalGastosEfetivos) / profile.rendaMensal : 0;
  
  // FATOR POUPANÇA (até +25)
  if (taxaPoupanca >= 0.3) {
    score += 25;
  } else if (taxaPoupanca >= 0.2) {
    score += 15;
  } else if (taxaPoupanca >= 0.1) {
    score += 8;
  } else if (taxaPoupanca < 0) {
    score -= 20;
  }

  // FATOR DÍVIDAS (até -25)
  const totalDividas = profile.dividas.cartaoCredito + profile.dividas.emprestimos + profile.dividas.parcelamentos;
  if (totalDividas > profile.rendaMensal * 0.5) {
    score -= 25;
  } else if (totalDividas > profile.rendaMensal * 0.3) {
    score -= 15;
  } else if (totalDividas > profile.rendaMensal * 0.1) {
    score -= 8;
  } else if (totalDividas === 0) {
    score += 10;
  }

  // FATOR RESERVA (até +15)
  const reserva = profile.reservaFinanceira;
  if (reserva >= profile.rendaMensal * 6) {
    score += 15;
  } else if (reserva >= profile.rendaMensal * 3) {
    score += 10;
  } else if (reserva >= profile.rendaMensal) {
    score += 5;
  } else if (reserva === 0) {
    score -= 10;
  }
  
  return Math.max(0, Math.min(100, score));
}

function getNivelFinanceiro(xp: number): NivelFinanceiro {
  if (xp < 300) return 'iniciante';
  if (xp < 800) return 'intermediario';
  return 'avancado';
}

function getGamificationLevel(xp: number): number {
  if (xp >= 1000) return 5;
  if (xp >= 600) return 4;
  if (xp >= 300) return 3;
  if (xp >= 100) return 2;
  return 1;
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('aman_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserProfile;
        
        // Migrate legacy faturaDetalhada to historicoMeses if not present
        if (!parsed.historicoMeses) {
          const now = new Date();
          const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
          parsed.historicoMeses = {
            [currentMonthKey]: {
              faturaDetalhada: parsed.faturaDetalhada || {
                alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0
              }
            }
          };
        }
        
        return parsed;
      } catch (e) {
        console.error('Failed to parse saved profile', e);
      }
    }
    return {
      ...defaultProfile,
      diagnosticoGerado: false,
    };
  });

  // Save to localStorage whenever profile changes
  React.useEffect(() => {
    localStorage.setItem('aman_user_profile', JSON.stringify(profile));
  }, [profile]);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const atualizarPerfil = (partial: Partial<UserProfile>) => {
    setProfile((prev) => {
      const newProfile = { ...prev, ...partial };
      
      // Sync faturaDetalhada with historicoMeses to fix the dashboard showing only fixed expenses
      if (partial.faturaDetalhada) {
        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        newProfile.historicoMeses = {
          ...prev.historicoMeses,
          [currentMonthKey]: {
            ...prev.historicoMeses?.[currentMonthKey],
            faturaDetalhada: partial.faturaDetalhada,
            // @ts-ignore - Allow passing transacoes through partial
            transacoes: partial.transacoes || prev.historicoMeses?.[currentMonthKey]?.transacoes
          }
        };
      }

      const newScore = partial.scoreSaude !== undefined ? partial.scoreSaude : calcularScore(newProfile);
      if (newScore !== prev.scoreSaude) {
        newProfile.scoreAnterior = prev.scoreSaude;
      }
      return { ...newProfile, scoreSaude: newScore };
    });
  };

  const atualizarStreakDiario = () => {
    setProfile(prev => {
      const gami = prev.gamification || defaultProfile.gamification!;
      const hoje = new Date().toISOString().split('T')[0];
      if (gami.lastActiveDate === hoje) return prev; // já contou hoje

      const ultimo = gami.lastActiveDate ? new Date(gami.lastActiveDate) : null;
      const agora = new Date(hoje);
      const diffDias = ultimo ? Math.round((agora.getTime() - ultimo.getTime()) / 86400000) : 999;

      const novoStreak = diffDias === 1 ? gami.streak + 1 : 1;

      return {
        ...prev,
        gamification: { ...gami, streak: novoStreak, lastActiveDate: hoje }
      };
    });
  };

  const recalcularScore = () => {
    setProfile((prev) => {
      const newScore = calcularScore(prev);
      if (newScore === prev.scoreSaude) return prev;
      
      const diff = newScore - prev.scoreSaude;
      const novoEvento = {
        id: Date.now().toString(),
        tipo: 'score' as const,
        mensagem: `📊 Score ${diff > 0 ? 'subiu' : 'caiu'} ${Math.abs(diff)} pts`,
        data: new Date().toISOString()
      };
      
      return { 
        ...prev, 
        scoreSaude: newScore,
        scoreAnterior: prev.scoreSaude,
        historicoEventos: [novoEvento, ...prev.historicoEventos].slice(0, 3)
      };
    });
  };

  const acceptChallenge = (challengeId: string, totalStages: number) => {
    setProfile((prev) => {
      const gami = prev.gamification || defaultProfile.gamification!;
      if (gami.activeChallenges.includes(challengeId)) return prev;
      
      const newProgress = { ...gami.challengeProgress };
      newProgress[challengeId] = {
        currentStage: 0,
        totalStages: totalStages || 1,
        lastUpdate: '',
        acceptedAt: new Date().toISOString()
      };

      return {
        ...prev,
        gamification: {
          ...gami,
          activeChallenges: [...gami.activeChallenges, challengeId],
          challengeProgress: newProgress
        }
      };
    });
  };

  const progressChallenge = (challengeId: string, xpReward: number, title: string, passedTotalStages: number, level: 'success' | 'almost' | 'fail') => {
    setProfile((prev) => {
      const gami = prev.gamification || defaultProfile.gamification!;
      if (gami.completedChallenges?.includes(challengeId)) return prev;

      let progress = gami.challengeProgress?.[challengeId];
      if (!progress) {
        progress = {
          currentStage: 0,
          totalStages: passedTotalStages || 2, // Force at least 2 stages so it doesn't complete instantly
          lastUpdate: '',
          acceptedAt: new Date().toISOString(),
          logs: []
        };
      }

      const today = new Date().toISOString().split('T')[0];
      if (progress.lastUpdate === today) {
        // Already progressed today
        return prev;
      }

      // 'fail' doesn't increment stage but counts as a log, unless you want it to count.
      // Let's increment stage regardless so they finish the challenge duration, but xp could be varied later.
      const newCurrentStage = progress.currentStage + 1;
      
      const newLog = { date: today, level };
      const newLogs = [...(progress.logs || []), newLog];

      if (newCurrentStage >= progress.totalStages) {
        // Complete challenge
        return completeChallengeLogic(prev, challengeId, xpReward, title);
      }

      // Just update progress
      return {
        ...prev,
        gamification: {
          ...gami,
          challengeProgress: {
            ...gami.challengeProgress,
            [challengeId]: {
              ...progress,
              currentStage: newCurrentStage,
              lastUpdate: today,
              logs: newLogs
            }
          }
        }
      };
    });
  };

  const completeChallengeLogic = (prev: UserProfile, challengeId: string, xpReward: number, title: string) => {
    const gami = prev.gamification || defaultProfile.gamification!;
    const today = new Date().toISOString().split('T')[0];
    let newStreak = gami.streak;
    
    // Calculate streak
    if (gami.lastActiveDate) {
      const lastDate = new Date(gami.lastActiveDate);
      const currentDate = new Date(today);
      const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 1) {
        newStreak += 1; // Consecutive day
      } else if (diffDays > 1) {
        newStreak = 1; // Streak broken
      }
    } else {
      newStreak = 1; // First time
    }

    const newXp = gami.xp + xpReward;
    const newLevel = getGamificationLevel(newXp);

    const novoEvento = {
      id: Date.now().toString(),
      tipo: 'desafio' as const,
      mensagem: `🏆 Missão concluída: ${title} (+${xpReward}XP)`,
      data: new Date().toISOString()
    };

    return {
      ...prev,
      gamification: {
        ...gami,
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        lastActiveDate: today,
        activeChallenges: gami.activeChallenges?.filter(id => id !== challengeId) || [],
        completedChallenges: [...(gami.completedChallenges || []), challengeId]
      },
      historicoEventos: [novoEvento, ...prev.historicoEventos].slice(0, 3)
    };
  };

  const completeChallenge = (challengeId: string, xpReward: number, title: string) => {
    setProfile((prev) => completeChallengeLogic(prev, challengeId, xpReward, title));
  };

  const completarDesafio = (xp: number, titulo: string) => {
    setProfile((prev) => {
      const novoEvento = {
        id: Date.now().toString(),
        tipo: 'desafio' as const,
        mensagem: `🏆 Desafio concluído: ${titulo}`,
        data: new Date().toISOString()
      };

      return {
        ...prev,
        historicoEventos: [novoEvento, ...prev.historicoEventos].slice(0, 3)
      };
    });
  };

  const resetProfile = () => {
    localStorage.removeItem('aman_user_profile');
    localStorage.removeItem('invoiceResult');
    localStorage.removeItem('finn_welcome_message');
    localStorage.removeItem('aman_desafios_gerados');
    sessionStorage.removeItem('gemini_alerts');
    sessionStorage.removeItem('gemini_alerts_v3');
    for (let key in sessionStorage) {
      if (key.startsWith('gemini_alerts')) {
        sessionStorage.removeItem(key);
      }
    }
    setProfile({
      ...defaultProfile,
      diagnosticoGerado: false,
    });
  };

  return (
    <ProfileContext.Provider value={{ 
      profile, 
      setProfile, 
      updateProfile,
      acceptChallenge,
      progressChallenge,
      completeChallenge,
      completarDesafio,
      recalcularScore,
      atualizarPerfil,
      resetProfile,
      atualizarStreakDiario
    }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
