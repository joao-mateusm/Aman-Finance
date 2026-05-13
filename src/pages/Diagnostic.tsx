import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, AlertTriangle, Target, RefreshCw, CheckCircle2 } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';
import { gerarDiagnostico } from '../hooks/useGeminiDiagnostico';

interface DiagnosticoData {
  profile: string;
  score: number;
  main_risks: string[];
  positive_habits: string[];
}

export function Diagnostic() {
  const navigate = useNavigate();
  const { profile, atualizarPerfil } = useProfile();
  
  const [animatedScore, setAnimatedScore] = useState(0);
  const [diagnostico, setDiagnostico] = useState<DiagnosticoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDiagnostico = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await gerarDiagnostico(profile);
      setDiagnostico(data);
      atualizarPerfil({ 
        diagnosticoGerado: true,
        scoreSaude: data.score
      });
      
      // Animate score
      const targetScore = data.score;
      const duration = 1500;
      const steps = 60;
      const stepTime = duration / steps;
      let currentStep = 0;

      const timer = setInterval(() => {
        currentStep++;
        setAnimatedScore(Math.round((targetScore / steps) * currentStep));
        if (currentStep >= steps) {
          clearInterval(timer);
          setAnimatedScore(targetScore);
        }
      }, stepTime);

      return () => clearInterval(timer);
    } catch (err) {
      console.error("Erro ao gerar diagnóstico:", err);
      setError("Não foi possível gerar o diagnóstico agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostico();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-success';
    if (score >= 40) return 'text-primary';
    return 'text-destructive';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 70) return 'Saudável';
    if (score >= 40) return 'Em desenvolvimento';
    return 'Atenção necessária';
  };

  const getFinnExpression = (score: number) => {
    if (score >= 70) return 'celebrating';
    if (score >= 50) return 'happy';
    return 'worried';
  };

  const scoreColorClass = diagnostico ? getScoreColor(diagnostico.score) : 'text-muted';
  const strokeDashoffset = 283 - (283 * animatedScore) / 100; // 2 * pi * 45 = ~283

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
            <h1 className="text-lg font-bold text-secondary leading-tight">Seu Diagnóstico</h1>
            <p className="text-xs text-muted-foreground font-semibold">Baseado no seu perfil</p>
          </div>
          {!loading && diagnostico && (
            <button 
              onClick={fetchDiagnostico}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
              title="Refazer diagnóstico"
            >
              <RefreshCw size={18} />
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-24">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6 animate-pulse">
              <FinnMascot expression="thinking" size={100} animate={true} />
              <p className="text-sm font-bold text-muted-foreground text-center animate-bounce">
                Finn está analisando seus dados...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <AlertTriangle size={48} className="text-destructive" />
              <p className="text-sm font-bold text-secondary text-center">{error}</p>
              <button 
                onClick={fetchDiagnostico}
                className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm"
              >
                Tentar novamente
              </button>
            </div>
          ) : diagnostico ? (
            <>
              {/* Score Card */}
              <div className="flex flex-col items-center justify-center py-6 animate-pop-in">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle 
                      cx="50" cy="50" r="45" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="8" 
                      className="text-muted"
                    />
                    {/* Progress circle */}
                    <circle 
                      cx="50" cy="50" r="45" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="8" 
                      strokeLinecap="round"
                      strokeDasharray="283"
                      strokeDashoffset={strokeDashoffset}
                      className={`${scoreColorClass} transition-all duration-100 ease-out`}
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className={`text-4xl font-black ${scoreColorClass}`}>{animatedScore}</span>
                  </div>
                </div>
                <h2 className={`mt-4 font-bold text-lg ${scoreColorClass}`}>
                  {getScoreLabel(diagnostico.score)}
                </h2>
                <p className="text-sm font-medium text-muted-foreground capitalize mt-1">
                  Perfil: {diagnostico.profile}
                </p>
              </div>

              {/* Diagnostic Cards */}
              <div className="space-y-3 animate-slide-left" style={{ animationDelay: '0.1s' }}>
                
                {/* Hábitos Positivos */}
                <div className="p-4 rounded-2xl border bg-success/5 border-success/20">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp size={18} className="text-success" />
                    <h3 className="font-bold text-success">Hábitos Positivos</h3>
                  </div>
                  <ul className="space-y-2">
                    {diagnostico.positive_habits.map((habit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-secondary leading-relaxed">
                        <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                        <span>{habit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Riscos */}
                <div className="p-4 rounded-2xl border bg-amber-50 border-amber-200">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle size={18} className="text-amber-600" />
                    <h3 className="font-bold text-amber-600">Principais Riscos</h3>
                  </div>
                  <ul className="space-y-2">
                    {diagnostico.main_risks.map((risk, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-secondary leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Finn */}
              <div className="my-8 flex justify-center animate-pop-in" style={{ animationDelay: '0.3s' }}>
                <FinnMascot 
                  expression={getFinnExpression(diagnostico.score)} 
                  size={80} 
                  message={diagnostico.score >= 70 ? "Você está indo super bem! Continue assim." : "Temos alguns pontos para ajustar, mas eu tô aqui pra ajudar!"} 
                  animate={true} 
                />
              </div>
            </>
          ) : null}

        </div>

        {/* Bottom Action */}
        {!loading && diagnostico && (
          <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-background via-background to-transparent">
            <button 
              onClick={() => navigate('/dashboard')}
              className="w-full py-4 rounded-2xl font-bold text-sm bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              🚀 Começar minha jornada
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
