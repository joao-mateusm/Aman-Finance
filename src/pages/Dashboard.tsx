import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Bell, TrendingDown, PiggyBank, BookOpen, ChevronRight, ChevronLeft, UserCircle, X, ArrowRight, FileText, RefreshCw, CalendarDays, Target, Trophy, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FinnMascot } from '../components/FinnMascot';
import { BottomNav } from '../components/BottomNav';
import { useProfile } from '../context/ProfileContext';
import { SmartAlert } from '../lib/alerts';
import { getTipsForProfile } from '../lib/tips';
import { useGeminiAlerts } from '../hooks/useGeminiAlerts';
import { useGeminiDesafios } from '../hooks/useGeminiDesafios';
import { useWelcomeNotification } from '../hooks/useWelcomeNotification';

export function Dashboard() {
  const navigate = useNavigate();
  const { profile, acceptChallenge, progressChallenge, atualizarStreakDiario, atualizarPerfil } = useProfile();
  const [progress, setProgress] = useState(0);
  const [isGastosExpanded, setIsGastosExpanded] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [visualizedDate, setVisualizedDate] = useState(() => new Date());
  const alertsScrollRef = useRef<HTMLDivElement>(null);
  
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

  const scrollAlerts = (direction: 'left' | 'right') => {
    if (alertsScrollRef.current) {
      const scrollAmount = 300;
      alertsScrollRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const handlePrevMonth = () => {
    setVisualizedDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  };

  const handleNextMonth = () => {
    setVisualizedDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  const monthKey = `${visualizedDate.getFullYear()}-${String(visualizedDate.getMonth() + 1).padStart(2, '0')}`;
  const mesesNomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  
  // O fatura detalhada agora vem prioritariamente do mês selecionado
  const transacoesMes = profile.historicoMeses?.[monthKey]?.transacoes || [];
  const fatura = profile.historicoMeses?.[monthKey]?.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
  const faturaTotalCategorizada = fatura.alimentacao + fatura.transporte + fatura.moradia + fatura.assinaturas + fatura.outros + (fatura.saude || 0) + (fatura.educacao || 0) + (fatura.viagens || 0) + (fatura.comprasOnline || 0) + (fatura.lazer || 0);
  
  // O VA cobre apenas os gastos fixos (alimentação), não os gastos da fatura (cartão de crédito).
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
    gastoViagensEfetivo +
    gastoSaudeEfetivo +
    gastoEducacaoEfetivo +
    gastoComprasOnlineEfetivo +
    gastoLazerEfetivo +
    gastoOutrosEfetivo;

  const sobraAtual = profile.rendaMensal - totalGastoEfetivo;
  
  const gastosEfetivos = useMemo(() => ({
    moradia: gastoMoradiaEfetivo,
    alimentacao: gastoAlimentacaoEfetivo,
    transporte: gastoTransporteEfetivo,
    assinaturas: gastoAssinaturasEfetivo,
    viagens: gastoViagensEfetivo,
    saude: gastoSaudeEfetivo,
    educacao: gastoEducacaoEfetivo,
    comprasOnline: gastoComprasOnlineEfetivo,
    lazer: gastoLazerEfetivo,
    outros: gastoOutrosEfetivo,
    dividas: profile.dividas.cartaoCredito + profile.dividas.emprestimos + profile.dividas.parcelamentos,
  }), [gastoMoradiaEfetivo, gastoAlimentacaoEfetivo, gastoTransporteEfetivo, gastoAssinaturasEfetivo, gastoViagensEfetivo, gastoSaudeEfetivo, gastoEducacaoEfetivo, gastoComprasOnlineEfetivo, gastoLazerEfetivo, gastoOutrosEfetivo, profile.dividas.cartaoCredito, profile.dividas.emprestimos, profile.dividas.parcelamentos]);
  
  const { alerts, isLoading: loadingAlerts, dismissAlert, refreshAlerts } = useGeminiAlerts(profile, gastosEfetivos);
  const { desafios, isLoading: loadingDesafios } = useGeminiDesafios(profile, gastosEfetivos, totalGastoEfetivo);
  
  const [showNewMonthModal, setShowNewMonthModal] = useState<string | null>(null);

  useEffect(() => {
    const isCurrentRealMonth = monthKey === `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const hasHistory = !!profile.historicoMeses?.[monthKey];
    
    // Only show modal if navigating to a month without history AND it's not the first load for the current month (unless we really want to force it). Let's show it if it doesn't have history and it's not the main month or hasn't been set up.
    if (!hasHistory && !isCurrentRealMonth) {
      setShowNewMonthModal(monthKey);
    }
  }, [monthKey, profile.historicoMeses]);

  const handleStartMonthSetup = () => {
    const novoHistorico = {
      ...profile.historicoMeses,
      [showNewMonthModal || monthKey]: {
        faturaDetalhada: { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0 },
        transacoes: []
      }
    };
    atualizarPerfil({
      historicoMeses: novoHistorico
    });
    setShowNewMonthModal(null);
    navigate('/profile'); // Goes to profile to edit fixed expenses
  };

  const handleSkipMonthSetup = () => {
    // Just initialize the month as empty by updating profile
    const novoHistorico = {
      ...profile.historicoMeses,
      [showNewMonthModal || monthKey]: {
        faturaDetalhada: { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0 },
        transacoes: []
      }
    };
    atualizarPerfil({
      historicoMeses: novoHistorico
    });
    setShowNewMonthModal(null);
  };
  
  useEffect(() => {
    atualizarStreakDiario();
  }, []);

  useEffect(() => {
    // Animate progress bar on mount
    const timer = setTimeout(() => setProgress(15), 300); // Dummy progress for now
    return () => clearTimeout(timer);
  }, []);

  const getAlertColors = (type: SmartAlert['type']) => {
    switch (type) {
      case 'warning': return 'bg-amber-50 border-amber-200';
      case 'danger': return 'bg-destructive/5 border-destructive/20';
      case 'success': return 'bg-success/5 border-success/20';
      case 'info': return 'bg-primary/5 border-primary/15';
      default: return 'bg-card border-border';
    }
  };

  const formatCurrency = (val: number) => 
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        <div className="flex-1 overflow-y-auto scrollbar-hide pb-20">
          {/* Header */}
          <header className="px-6 pt-6 pb-4 animate-pop-in" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-secondary flex items-center gap-2">
                  Olá, {profile.nome}! <span className="text-xl">👋</span>
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    <span>🔥</span> {profile.gamification?.streak || 0} dias
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    <span>⭐</span> Nível {profile.gamification?.level || 1}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => navigate('/profile')}
                className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center border-2 border-primary/20"
              >
                {profile.nome.charAt(0).toUpperCase()}
              </button>
            </div>

            {/* Meta Progress Bar */}
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Target size={14} className="text-primary" />
                  <span className="text-xs font-bold text-secondary uppercase tracking-wider">Meta: {profile.objetivoFinanceiro || 'Definir objetivo'}</span>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground">
                  {profile.valorObjetivo > 0 ? `${Math.min(100, Math.round((profile.reservaFinanceira / profile.valorObjetivo) * 100))}%` : '0%'}
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${profile.valorObjetivo > 0 ? Math.min(100, (profile.reservaFinanceira / profile.valorObjetivo) * 100) : 0}%` }} 
                />
              </div>
              <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                <span>{formatCurrency(profile.reservaFinanceira)}</span>
                <span>{formatCurrency(profile.valorObjetivo || 0)}</span>
              </div>
            </div>
          </header>

          {/* Month Navigator */}
          <section className="px-6 mb-4 animate-pop-in" style={{ animationDelay: '0.12s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between bg-primary/5 border border-primary/10 p-2.5 rounded-2xl">
              <button onClick={handlePrevMonth} className="p-1.5 rounded-xl text-primary hover:bg-primary/10 transition-colors">
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-primary" />
                <span className="font-bold text-sm text-secondary">
                  {mesesNomes[visualizedDate.getMonth()]} <span className="font-bold text-primary">{visualizedDate.getFullYear()}</span>
                </span>
              </div>
              <button onClick={handleNextMonth} className="p-1.5 rounded-xl text-primary hover:bg-primary/10 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
            {monthKey !== `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}` && (
              <p className="text-[10px] text-center text-muted-foreground font-semibold mt-2">
                Você esta visualizando os dados de um mês diferente do atual.
              </p>
            )}
          </section>

          {/* Preview: Desafios */}
          <section className="px-6 mb-6 animate-pop-in" style={{ animationDelay: '0.15s', animationFillMode: 'both' }}>
            {/* Desafio em Destaque */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-secondary flex items-center gap-1.5"><Trophy size={14} className="text-primary"/> Missão do Dia</h3>
              </div>
              
              {loadingDesafios ? (
                <div className="p-4 rounded-2xl bg-muted/50 border border-border animate-pulse h-20"></div>
              ) : desafios.length > 0 ? (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-sm relative overflow-hidden flex flex-col gap-3">
                  <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/10 rounded-full blur-xl"></div>
                  <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-bold text-secondary leading-tight">{desafios[0].title}</h4>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight line-clamp-2">{desafios[0].description}</p>
                  </div>
                  
                  {(() => {
                    const challenge = desafios[0];
                    const isCompleted = profile.gamification?.completedChallenges.includes(challenge.id);
                    const isAccepted = profile.gamification?.activeChallenges.includes(challenge.id);
                    const progress = profile.gamification?.challengeProgress?.[challenge.id];
                    const rawTotal = challenge.totalStages || 1;
                    const totalStages = Math.max(2, rawTotal);
                    const canProgress = progress?.lastUpdate !== new Date().toISOString().split('T')[0];
                    const currentStage = progress?.currentStage || 0;

                    if (isCompleted) {
                      return (
                        <div className="w-full py-2 bg-success/20 text-success rounded-xl text-xs font-bold text-center relative z-10 flex items-center justify-center gap-2">
                          <span>✅</span> Feito!
                        </div>
                      );
                    }
                    if (isAccepted) {
                      return (
                        <div className="w-full relative z-10 space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                            <span>Progresso</span>
                            <span>{currentStage}/{totalStages}</span>
                          </div>
                          <div className="h-1.5 bg-border rounded-full overflow-hidden w-full">
                            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${Math.max(0, (currentStage / totalStages) * 100)}%` }} />
                          </div>
                          <button 
                            disabled={!canProgress}
                            onClick={() => handleRegisterProgress(challenge.id, challenge.title, 50, totalStages)} 
                            className="w-full py-2 bg-primary text-primary-foreground rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {canProgress ? 'Registrar Progresso' : 'Progresso Salvo (Volte Amanhã)'}
                          </button>
                        </div>
                      );
                    }
                    return (
                      <button 
                        onClick={() => acceptChallenge(challenge.id, totalStages)} 
                        className="w-full py-2 bg-card text-primary border border-primary/20 rounded-xl text-xs font-bold hover:bg-primary/5 transition-colors shadow-sm active:scale-95 relative z-10"
                      >
                        Aceitar Missão
                      </button>
                    );
                  })()}
                </div>
              ) : null}
            </div>
          </section>

          {/* Alertas Comportamentais */}
          <section className="mb-4 animate-pop-in" style={{ animationDelay: '0.12s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between px-6 mb-2">
              <h3 className="text-sm font-bold text-secondary">Alertas do Finn</h3>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => scrollAlerts('left')}
                  className="p-1.5 rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={() => scrollAlerts('right')}
                  className="p-1.5 rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
                <button 
                  onClick={() => refreshAlerts()}
                  disabled={loadingAlerts}
                  className="p-1.5 ml-1 rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={14} className={loadingAlerts ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>
            <div ref={alertsScrollRef} className="flex gap-3 overflow-x-auto scrollbar-hide px-5 pb-2 snap-x">
              {loadingAlerts ? (
                <>
                  {[1, 2].map((i) => (
                    <div key={i} className="flex-shrink-0 w-[220px] p-3 rounded-2xl border border-border bg-muted/50 animate-pulse snap-center">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 rounded-full bg-muted-foreground/20"></div>
                        <div className="h-3 w-20 bg-muted-foreground/20 rounded"></div>
                      </div>
                      <div className="h-2 w-full bg-muted-foreground/20 rounded mb-1.5"></div>
                      <div className="h-2 w-4/5 bg-muted-foreground/20 rounded"></div>
                    </div>
                  ))}
                </>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className={`flex-shrink-0 w-[220px] p-3 rounded-2xl border ${getAlertColors(alert.type)} relative snap-center flex flex-col justify-center`}>
                    {alert.dismissible && (
                      <button 
                        onClick={() => dismissAlert(alert.id)}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                    <div className="flex items-center gap-2 mb-1 pr-5">
                      <span className="text-base">{alert.emoji}</span>
                      <h3 className="font-bold text-xs text-secondary leading-tight">{alert.title}</h3>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-snug">
                      {alert.body}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Resumo do Mês - Grid 2x2 */}
          <section className="px-6 mt-6 animate-pop-in" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-secondary">Resumo do mês</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-[11px] text-muted-foreground mb-1">Total de gastos (efetivo)</p>
                <p className="text-sm font-bold text-destructive">{formatCurrency(totalGastoEfetivo)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-[11px] text-muted-foreground mb-1">Renda mensal</p>
                <p className="text-sm font-bold text-success">{formatCurrency(profile.rendaMensal)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-[11px] text-muted-foreground mb-1">Dívidas ativas</p>
                <p className="text-sm font-bold text-amber-500">
                  {formatCurrency(profile.dividas.cartaoCredito + profile.dividas.emprestimos + profile.dividas.parcelamentos)}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-[11px] text-muted-foreground mb-1">Sobra estimada</p>
                <p className="text-sm font-bold text-primary">{formatCurrency(sobraAtual)}</p>
              </div>
            </div>
          </section>

          {/* Top Gastos */}
          <section className="px-6 mt-6 animate-pop-in" style={{ animationDelay: '0.22s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-secondary">Top gastos (efetivos)</h3>
              <button 
                onClick={() => setIsGastosExpanded(!isGastosExpanded)}
                className="text-[10px] font-bold text-primary hover:underline"
              >
                {isGastosExpanded ? 'Ver menos' : 'Ver todos'}
              </button>
            </div>
            <div className="space-y-3 bg-card p-4 rounded-2xl border border-border shadow-sm">
              {(() => {
                const alimentacaoBruto = profile.gastos.alimentacao + (fatura.alimentacao || 0);
                const beneficiosAlimentacao = profile.beneficios.valeAlimentacao + profile.beneficios.valeRefeicao;
                const descontoAlimentacao = Math.min(profile.gastos.alimentacao, beneficiosAlimentacao);

                const transporteBruto = profile.gastos.transporte + (fatura.transporte || 0);
                const beneficioTransporte = profile.beneficios.valeTransporte;
                const descontoTransporte = Math.min(profile.gastos.transporte, beneficioTransporte);

                const gastosArray = [
                  ['moradia', gastoMoradiaEfetivo, 0, 0],
                  ['alimentação', gastoAlimentacaoEfetivo, alimentacaoBruto, descontoAlimentacao],
                  ['transporte', gastoTransporteEfetivo, transporteBruto, descontoTransporte],
                  ['assinaturas', gastoAssinaturasEfetivo, 0, 0],
                  ['viagens', gastoViagensEfetivo, 0, 0],
                  ['saúde', gastoSaudeEfetivo, 0, 0],
                  ['educação', gastoEducacaoEfetivo, 0, 0],
                  ['compras online', gastoComprasOnlineEfetivo, 0, 0],
                  ['lazer', gastoLazerEfetivo, 0, 0],
                  ['outros', gastoOutrosEfetivo, 0, 0]
                ]
                  .filter((item) => (item[1] as number) > 0 || (item[2] as number) > 0)
                  .sort((a, b) => {
                    const valA = (a[1] as number) > 0 ? (a[1] as number) : (a[2] as number);
                    const valB = (b[1] as number) > 0 ? (b[1] as number) : (b[2] as number);
                    return valB - valA;
                  });

                const displayedGastos = isGastosExpanded ? gastosArray : gastosArray.slice(0, 4);

                return displayedGastos.map(([cat, val, bruto, desconto], i) => {
                  const effectiveVal = val as number;
                  const grossVal = bruto as number;
                  const discountVal = desconto as number;
                  
                  // Se o valor efetivo foi zerado pelo benefício, mas há valor bruto
                  const pct = totalGastoEfetivo > 0 && effectiveVal > 0 ? (effectiveVal / totalGastoEfetivo) * 100 : (grossVal > 0 ? 5 : 0);
                  
                  const emojis: Record<string, string> = {
                    moradia: '🏠',
                    'alimentação': '🍔',
                    transporte: '🚗',
                    assinaturas: '📱',
                    viagens: '✈️',
                    'saúde': '💊',
                    'educação': '📚',
                    'compras online': '🛒',
                    lazer: '🎮',
                    outros: '🛍️',
                    'cartão em atraso': '💳',
                    emprestimos: '🏦',
                    parcelamentos: '📦'
                  };

                  const catName = cat as string;
                  const isExpanded = expandedCategory === catName;
                  const toggleExpand = () => setExpandedCategory(isExpanded ? null : catName);
                  
                  // Mapeia o nome "compras online" ou "alimentação", etc para comparar com as transacoes
                  const catTransactions = transacoesMes.filter(t => {
                    const normalizedCat = t.categoria.toLowerCase();
                    if (catName === 'alimentação') return normalizedCat === 'alimentação' || normalizedCat === 'alimentacao' || normalizedCat === 'mercado';
                    if (catName === 'compras online') return normalizedCat === 'compras online' || normalizedCat === 'compras';
                    if (catName === 'saúde') return normalizedCat === 'saúde' || normalizedCat === 'saude';
                    if (catName === 'educação') return normalizedCat === 'educação' || normalizedCat === 'educacao';
                    return normalizedCat === catName;
                  });

                  return (
                    <div key={i} className="" onClick={toggleExpand}>
                      <div className="cursor-pointer hover:opacity-80 transition-opacity">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <div className="flex flex-col">
                            <span className="font-medium text-secondary capitalize">{emojis[catName] || '💸'} {catName === 'cartaoCredito' ? 'Cartão de Crédito' : catName}</span>
                            {discountVal > 0 && (
                              <span className="text-[10px] text-muted-foreground mt-0.5">
                                Bruto: {formatCurrency(grossVal)} (Cobrindo {formatCurrency(discountVal)} com benefício)
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="font-bold text-muted-foreground">{formatCurrency(effectiveVal)}</span>
                            {discountVal > 0 && effectiveVal === 0 && (
                              <span className="text-[9px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded mt-0.5">100% Coberto</span>
                            )}
                          </div>
                        </div>
                        <div className="h-3 rounded-full bg-destructive/10 overflow-hidden relative">
                          <div className="h-full bg-destructive/60 rounded-full transition-all duration-500 relative z-10" style={{ width: `${pct}%` }} />
                          {discountVal > 0 && effectiveVal === 0 && (
                             <div className="absolute top-0 left-0 h-full bg-success/40 rounded-full w-full z-0" />
                          )}
                        </div>
                      </div>
                      {isExpanded && catTransactions.length > 0 && (
                        <div className="mt-3 pl-3 border-l-2 border-primary/20 space-y-2 animate-pop-in">
                          {catTransactions.map((t, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs">
                              <span className="text-muted-foreground truncate mr-2" title={t.descricao}>{t.descricao}</span>
                              <span className="font-medium text-secondary whitespace-nowrap">{formatCurrency(t.valor)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </section>

          {/* Upload Fatura Card */}
          <section className="mx-5 mt-6 animate-pop-in" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
            <div 
              onClick={() => {
                localStorage.setItem('targetMonthKey', monthKey);
                navigate('/upload-fatura');
              }}
              className="p-4 rounded-2xl bg-card border border-border shadow-sm cursor-pointer hover:bg-muted/50 transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-secondary">📄 Subir nova fatura</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Analise seus gastos com IA</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" />
            </div>
          </section>

          {/* Trilha de Conhecimento (Bottom) */}
          <section className="px-6 mt-6 mb-6 animate-pop-in" style={{ animationDelay: '0.35s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-secondary flex items-center gap-1.5"><BookOpen size={14} className="text-secondary"/> Aprender</h3>
              <button onClick={() => navigate('/knowledge')} className="text-[10px] font-bold text-primary hover:underline">Continuar trilha</button>
            </div>
            <div className="p-3 rounded-2xl bg-card border border-border shadow-sm flex items-center gap-3 relative overflow-hidden cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => navigate('/knowledge')}>
              <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">📍</div>
              <div className="flex-1">
                <p className="text-xs font-bold text-secondary">Gastos invisíveis</p>
                <p className="text-[10px] text-muted-foreground">Onde seu dinheiro está indo?</p>
              </div>
              <ChevronRight size={14} className="text-muted-foreground" />
            </div>
          </section>

        </div>

        {/* Bottom Navigation */}
        <BottomNav />

        {/* New Month Modal */}
        {showNewMonthModal && (
          <div className="absolute inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-xl border border-border animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4 text-xl">
                🗓️
              </div>
              <h3 className="text-xl font-bold text-secondary mb-2">Preparar novo mês?</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Você acessou um mês sem dados registrados. Deseja revisar seus gastos fixos e enviar uma nova fatura? <br/><br/>
                Seus gastos fixos serão reaproveitados do mês anterior como base.
              </p>
              
              <div className="space-y-3">
                <button 
                  onClick={handleStartMonthSetup}
                  className="w-full p-4 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors active:scale-95 shadow-md flex justify-between items-center"
                >
                  <span>Revisar Gastos Fixos</span>
                  <ArrowRight size={18} />
                </button>
                
                <button 
                  onClick={() => {
                     localStorage.setItem('targetMonthKey', showNewMonthModal || monthKey);
                     setShowNewMonthModal(null);
                     navigate('/upload-fatura');
                  }}
                  className="w-full p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary flex items-center justify-between transition-colors active:scale-95"
                >
                  <span className="font-bold">Subir Fatura do Cartão</span>
                  <FileText size={18} />
                </button>
                
                <button 
                  onClick={handleSkipMonthSetup}
                  className="w-full mt-2 p-3 rounded-xl text-muted-foreground hover:bg-muted text-sm transition-colors"
                >
                  Continuar sem atualizar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reflection Modal */}
        {reflectionModal && (
          <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-xl border border-border animate-in zoom-in-95 duration-200" style={{ zIndex: 60 }}>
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
