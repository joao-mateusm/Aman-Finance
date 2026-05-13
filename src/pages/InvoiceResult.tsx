import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { Transacao } from '../lib/mockInvoices';
import { useProfile } from '../context/ProfileContext';
import { useGeminiInvoiceInsight } from '../hooks/useGeminiInvoiceInsight';

export const categoryEmoji: Record<string, string> = {
  'alimentação':    '🍔',
  'compras-online': '🛍️',
  'compras':        '🛍️',
  'transporte':     '🚗',
  'lazer':          '🎮',
  'saúde':          '💊',
  'assinaturas':    '📺',
  'moradia':        '🏠',
  'educação':       '📚',
  'outros':         '📦',
};

const categoryColors: Record<string, string> = {
  'alimentação':    'bg-orange-500',
  'compras-online': 'bg-blue-500',
  'compras':        'bg-blue-500',
  'transporte':     'bg-emerald-500',
  'lazer':          'bg-violet-500',
  'saúde':          'bg-rose-500',
  'assinaturas':    'bg-amber-500',
  'moradia':        'bg-indigo-500',
  'educação':       'bg-cyan-500',
  'outros':         'bg-slate-400',
};

export function InvoiceResult() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useProfile();
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [totais, setTotais] = useState<Record<string, number>>({});
  const [totalGeral, setTotalGeral] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('invoiceResult');
    if (stored) {
      try {
        const parsed: Transacao[] = JSON.parse(stored);
        setTransacoes(parsed);
        
        // Calculate totals
        let total = 0;
        const categoryTotals: Record<string, number> = {};
        
        let sumAlimentacao = 0;
        let sumTransporte = 0;
        let sumMoradia = 0;
        let sumAssinaturas = 0;
        let sumViagens = 0;
        let sumSaude = 0;
        let sumEducacao = 0;
        let sumComprasOnline = 0;
        let sumLazer = 0;
        let sumOutros = 0;

        parsed.forEach(t => {
          total += t.valor;
          categoryTotals[t.categoria] = (categoryTotals[t.categoria] || 0) + t.valor;
          
          const cat = t.categoria.toLowerCase();
          if (cat === 'alimentação' || cat === 'alimentacao' || cat === 'mercado') sumAlimentacao += t.valor;
          else if (cat === 'transporte') sumTransporte += t.valor;
          else if (cat === 'moradia' || cat === 'contas') sumMoradia += t.valor;
          else if (cat === 'assinaturas') sumAssinaturas += t.valor;
          else if (cat === 'viagens') sumViagens += t.valor;
          else if (cat === 'saúde' || cat === 'saude') sumSaude += t.valor;
          else if (cat === 'educação' || cat === 'educacao') sumEducacao += t.valor;
          else if (cat === 'compras online' || cat === 'compras') sumComprasOnline += t.valor;
          else if (cat === 'lazer') sumLazer += t.valor;
          else sumOutros += t.valor;
        });
        
        setTotalGeral(total);
        setTotais(categoryTotals);

        const savedMonthKey = localStorage.getItem('targetMonthKey');
        const targetMonthKey = savedMonthKey || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

        // Update profile with the new invoice data
        updateProfile({
          faturaDetalhada: {
            alimentacao: sumAlimentacao,
            transporte: sumTransporte,
            moradia: sumMoradia,
            assinaturas: sumAssinaturas,
            outros: sumOutros,
            saude: sumSaude,
            viagens: sumViagens,
            educacao: sumEducacao,
            comprasOnline: sumComprasOnline,
            lazer: sumLazer
          },
          historicoMeses: {
            ...profile.historicoMeses,
            [targetMonthKey]: {
              faturaDetalhada: {
                alimentacao: sumAlimentacao,
                transporte: sumTransporte,
                moradia: sumMoradia,
                assinaturas: sumAssinaturas,
                outros: sumOutros,
                saude: sumSaude,
                viagens: sumViagens,
                educacao: sumEducacao,
                comprasOnline: sumComprasOnline,
                lazer: sumLazer
              },
              transacoes: parsed
            }
          }
        });
        localStorage.removeItem('targetMonthKey'); // Clear after using

      } catch (e) {
        console.error('Failed to parse invoice result', e);
        navigate('/upload-fatura');
      }
    } else {
      navigate('/upload-fatura');
    }
  }, [navigate]);

  // Sort categories by total descending
  const sortedCategories: [string, number][] = useMemo(() => {
    return (Object.entries(totais) as [string, number][])
      .sort(([, a], [, b]) => b - a);
  }, [totais]);

  const topCategorias = useMemo(() => {
    return sortedCategories.slice(0, 3).map(([cat]) => cat);
  }, [sortedCategories]);
  
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const mesAtual = meses[new Date().getMonth()];
  const mensalidadeNecessaria = profile.valorObjetivo > 0 && profile.reservaFinanceira < profile.valorObjetivo 
    ? Math.ceil((profile.valorObjetivo - profile.reservaFinanceira) / 24) 
    : 0;

  const { insights, isLoading: loadingInsight } = useGeminiInvoiceInsight(
    profile,
    totalGeral,
    mesAtual,
    topCategorias,
    mensalidadeNecessaria,
    totais
  );

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertCircle size={18} className="text-destructive" />;
      case 'medium': return <Info size={18} className="text-amber-500" />;
      case 'low': return <CheckCircle2 size={18} className="text-success" />;
      default: return <Info size={18} className="text-primary" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-destructive/10 border-destructive/20 text-destructive';
      case 'medium': return 'bg-amber-500/10 border-amber-500/20 text-amber-600';
      case 'low': return 'bg-success/10 border-success/20 text-success';
      default: return 'bg-primary/10 border-primary/20 text-primary';
    }
  };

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
          <h1 className="text-lg font-bold text-secondary leading-tight">Análise da Fatura</h1>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-8 px-5">
          
          {/* Finn Insight */}
          <section className="mt-6 animate-pop-in">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 flex gap-4 items-center mb-4">
              <div className="shrink-0">
                <FinnMascot expression="thinking" size={48} animate={true} hideBubble={true} />
              </div>
              <p className="text-sm font-medium text-secondary leading-snug">
                Analisei {transacoes.length} transações. O total da sua fatura é <strong className="text-primary">R$ {totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>.
              </p>
            </div>

            {/* Gemini Insights */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-secondary mb-2">Insights do Finn</h3>
              {loadingInsight ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="p-4 rounded-2xl border bg-muted/50 animate-pulse">
                      <div className="h-4 bg-primary/20 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-primary/20 rounded w-full mb-1"></div>
                      <div className="h-3 bg-primary/20 rounded w-4/5"></div>
                    </div>
                  ))}
                </div>
              ) : (
                insights.map((insight, idx) => (
                  <div key={idx} className={`p-4 rounded-2xl border ${getSeverityColor(insight.severity)}`}>
                    <div className="flex items-center gap-2 mb-1.5">
                      {getSeverityIcon(insight.severity)}
                      <h4 className="font-bold text-sm">{insight.title}</h4>
                    </div>
                    <p className="text-sm text-secondary leading-relaxed">
                      {insight.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Resumo por Categoria */}
          <section className="mt-8 animate-pop-in" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-sm font-bold text-secondary mb-4">Resumo por Categoria</h3>
            <div className="space-y-4">
              {sortedCategories.map(([cat, valor]) => {
                const percent = (valor / totalGeral) * 100;
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-1.5 font-medium text-secondary capitalize">
                        <span>{categoryEmoji[cat] || '📦'}</span> {cat.replace('-', ' ')}
                      </div>
                      <span className="font-bold">R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${categoryColors[cat] || 'bg-primary'}`} 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Lista de Transações */}
          <section className="mt-8 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-sm font-bold text-secondary mb-4">Últimas Transações</h3>
            <div className="space-y-3">
              {transacoes.slice(0, 5).map((t, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                      {categoryEmoji[t.categoria] || '📦'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-secondary">{t.estabelecimento}</p>
                      <p className="text-[10px] text-muted-foreground">{t.data} • <span className="capitalize">{t.categoria.replace('-', ' ')}</span></p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-foreground">R$ {t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
              {transacoes.length > 5 && (
                <button className="w-full py-2 text-xs font-bold text-primary hover:underline">
                  Ver todas as {transacoes.length} transações
                </button>
              )}
            </div>
          </section>

          {/* Action Button */}
          <section className="mt-8 animate-pop-in" style={{ animationDelay: '0.3s' }}>
            <button 
              onClick={() => navigate('/diagnostico')}
              className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Ver meu diagnóstico completo <ArrowRight size={18} />
            </button>
          </section>

        </div>
      </div>
    </div>
  );
}
