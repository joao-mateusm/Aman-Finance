import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Flame, Zap, Trophy, Target, TrendingUp, TrendingDown, Sparkles, X, LogOut } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { useFinnAnalysis } from '../hooks/useFinnAnalysis';
import { MetaFinanceira } from '../lib/userProfile';

export function Profile() {
  const navigate = useNavigate();
  const { profile, atualizarPerfil, resetProfile } = useProfile();
  const { analysis, isLoading: isAnalysisLoading, fetchAnalysis } = useFinnAnalysis(profile);
  
  const [nome, setNome] = useState(profile.nome);
  const [idade, setIdade] = useState(profile.idade.toString());
  const [renda, setRenda] = useState(profile.rendaMensal.toString());
  const [vinculo, setVinculo] = useState(profile.vinculoTrabalhista);
  const [valeAlimentacao, setValeAlimentacao] = useState(profile.beneficios.valeAlimentacao.toString());
  const [valeRefeicao, setValeRefeicao] = useState(profile.beneficios.valeRefeicao.toString());
  const [valeTransporte, setValeTransporte] = useState(profile.beneficios.valeTransporte.toString());

  // Fixed expenses states
  const [moradia, setMoradia] = useState(profile.gastos.moradia.toString());
  const [alimentacaoFixo, setAlimentacaoFixo] = useState(profile.gastos.alimentacao.toString());
  const [transporteFixo, setTransporteFixo] = useState(profile.gastos.transporte.toString());
  const [assinaturasFixo, setAssinaturasFixo] = useState(profile.gastos.assinaturas.toString());
  const [outrosFixos, setOutrosFixos] = useState(profile.gastos.outros.toString());

  const [cartaoAtraso, setCartaoAtraso] = useState(profile.dividas.cartaoCredito.toString());
  const [emprestimos, setEmprestimos] = useState(profile.dividas.emprestimos.toString());
  const [parcelamentos, setParcelamentos] = useState(profile.dividas.parcelamentos.toString());

  const [metas, setMetas] = useState<MetaFinanceira[]>(
    profile.metas && profile.metas.length > 0
      ? profile.metas
      : [{
          id: 'meta-1',
          titulo: profile.objetivoFinanceiro || '',
          valorObjetivo: profile.valorObjetivo || 0,
          prazoMeses: 12,
          isPrincipal: true,
        }]
  );

  const addMeta = () => {
    setMetas([...metas, {
      id: `meta-${Date.now()}`,
      titulo: '',
      valorObjetivo: 0,
      prazoMeses: 12,
      isPrincipal: metas.length === 0
    }]);
  };

  const removeMeta = (id: string) => {
    const newMetas = metas.filter(m => m.id !== id);
    if (newMetas.length > 0 && !newMetas.some(m => m.isPrincipal)) {
      newMetas[0].isPrincipal = true;
    }
    setMetas(newMetas);
  };

  const updateMeta = (id: string, field: keyof MetaFinanceira, value: any) => {
    setMetas(metas.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const setPrincipalMeta = (id: string) => {
    setMetas(metas.map(m => ({ ...m, isPrincipal: m.id === id })));
  };

  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = () => {
    // Clear caches so that new name/data will trigger new messages
    localStorage.removeItem('finn_welcome_message');
    sessionStorage.removeItem('gemini_alerts');
    sessionStorage.removeItem('gemini_alerts_v3');
    for (let key in sessionStorage) {
      if (key.startsWith('gemini_alerts')) {
        sessionStorage.removeItem(key);
      }
    }

    const principalMeta = metas.find(m => m.isPrincipal) || metas[0];

    atualizarPerfil({
      nome,
      idade: Number(idade) || profile.idade,
      rendaMensal: Number(renda) || profile.rendaMensal,
      vinculoTrabalhista: vinculo,
      beneficios: {
        valeAlimentacao: Number(valeAlimentacao) || 0,
        valeRefeicao: Number(valeRefeicao) || 0,
        valeTransporte: Number(valeTransporte) || 0,
      },
      gastos: {
        ...profile.gastos,
        moradia: Number(moradia) || 0,
        alimentacao: Number(alimentacaoFixo) || 0,
        transporte: Number(transporteFixo) || 0,
        assinaturas: Number(assinaturasFixo) || 0,
        outros: Number(outrosFixos) || 0,
      },
      dividas: {
        cartaoCredito: Number(cartaoAtraso) || 0,
        emprestimos: Number(emprestimos) || 0,
        parcelamentos: Number(parcelamentos) || 0,
      },
      metas: metas,
      objetivoFinanceiro: principalMeta?.titulo || '',
      valorObjetivo: principalMeta?.valorObjetivo || 0,
      diagnosticoGerado: false, // Force regeneration of diagnosis
    });
    navigate('/diagnostico');
  };

  const scoreDiff = profile.scoreSaude - (profile.scoreAnterior || profile.scoreSaude);
  const scoreEvoluiu = scoreDiff > 0;

  const formatCurrency = (value: number) => 
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  const fatura = profile.faturaDetalhada || { alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0, saude: 0, educacao: 0, viagens: 0, comprasOnline: 0, lazer: 0 };
  
  const alimentacaoTotalReal = (Number(alimentacaoFixo) || 0) + (fatura.alimentacao || 0);
  const transporteTotalReal = (Number(transporteFixo) || 0) + (fatura.transporte || 0);
  const moradiaTotalReal = (Number(moradia) || 0) + (fatura.moradia || 0);
  const assinaturasTotalReal = (Number(assinaturasFixo) || 0) + (fatura.assinaturas || 0);
  const outrosTotalReal = (Number(outrosFixos) || 0) + (fatura.outros || 0) + (fatura.saude || 0) + (fatura.educacao || 0) + (fatura.viagens || 0) + (fatura.comprasOnline || 0) + (fatura.lazer || 0);

  const alimentacaoFixaEfetiva = Math.max(0, (Number(alimentacaoFixo) || 0) - ((Number(valeAlimentacao) || 0) + (Number(valeRefeicao) || 0)));
  const gastoAlimentacaoEfetivo = alimentacaoFixaEfetiva + (fatura.alimentacao || 0);

  const transporteFixoEfetivo = Math.max(0, (Number(transporteFixo) || 0) - (Number(valeTransporte) || 0));
  const gastoTransporteEfetivo = transporteFixoEfetivo + (fatura.transporte || 0);

  const totalGastos = moradiaTotalReal + gastoAlimentacaoEfetivo + gastoTransporteEfetivo + assinaturasTotalReal + outrosTotalReal;
  const sobraMensal = (Number(renda) || 0) - totalGastos;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 animate-slide-down">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-secondary leading-tight">Meu Perfil</h1>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide pb-8">
          
          {/* Avatar & Info */}
          <section className="px-5 flex flex-col items-center mt-2 animate-pop-in">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary mb-3">
              {profile.nome.charAt(0)}
            </div>
            <h2 className="text-xl font-bold text-secondary">{profile.nome}</h2>
            <div className="flex gap-2 mt-2">
              <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full capitalize">
                Nível {profile.nivelFinanceiro}
              </span>
            </div>
          </section>

          {/* Health Score Mini */}
          <section className="px-5 mt-8 animate-pop-in" style={{ animationDelay: '0.1s' }}>
            <div className="p-4 rounded-2xl bg-card border border-border shadow-sm flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
                  <circle 
                    cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" 
                    className="text-primary transition-all duration-1000 ease-out"
                    strokeDasharray={`${profile.scoreSaude * 2.827} 282.7`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-lg font-bold text-secondary leading-none">{profile.scoreSaude}</span>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold text-secondary mb-1">Saúde Financeira</h3>
                {scoreDiff !== 0 ? (
                  <p className={`text-xs font-medium flex items-center gap-1 ${scoreEvoluiu ? 'text-success' : 'text-destructive'}`}>
                    {scoreEvoluiu ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    Seu score {scoreEvoluiu ? 'evoluiu' : 'caiu'} {Math.abs(scoreDiff)} pontos
                  </p>
                ) : (
                  <p className="text-xs font-medium text-muted-foreground">
                    Seu score está estável
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Meu Progresso */}
          <section className="px-5 mt-6 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-sm font-bold text-secondary mb-3">Meu progresso</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-card border border-border shadow-sm flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-500 flex items-center justify-center shrink-0">
                  <Zap size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium">XP Total</p>
                  <p className="text-sm font-bold text-foreground">{profile.gamification?.xp || 0}</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-card border border-border shadow-sm flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center shrink-0">
                  <Trophy size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium">Desafios feitos</p>
                  <p className="text-sm font-bold text-foreground">{profile.gamification?.completedChallenges?.length || 0}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Quanto já guardei */}
          <section className="px-5 mt-6 animate-pop-in" style={{ animationDelay: '0.25s' }}>
            <h3 className="text-sm font-bold text-secondary mb-3">Reserva Financeira</h3>
            <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-xl font-bold text-primary">{formatCurrency(profile.reservaFinanceira)}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-1.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-bold text-foreground">Sobra mensal:</span> {formatCurrency(sobraMensal)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Botão Pedir análise ao Finn */}
          <section className="px-5 mt-6 animate-pop-in" style={{ animationDelay: '0.28s' }}>
            <button 
              onClick={() => {
                setShowAnalysisModal(true);
                fetchAnalysis();
              }}
              className="w-full py-4 rounded-xl bg-primary/10 text-primary font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              Pedir análise ao Finn
            </button>
          </section>

          {/* Editar Perfil */}
          <section className="px-5 mt-6 animate-pop-in" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-sm font-bold text-secondary mb-3">Editar perfil</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-[2]">
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Nome</label>
                  <input 
                    type="text" 
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Idade</label>
                  <input 
                    type="number" 
                    value={idade}
                    onChange={(e) => setIdade(e.target.value)}
                    className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Renda mensal</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                  <input 
                    type="number" 
                    value={renda}
                    onChange={(e) => setRenda(e.target.value)}
                    className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground focus:outline-none focus:border-primary transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Vínculo de trabalho</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'clt', label: 'CLT' },
                    { id: 'pj', label: 'PJ' },
                    { id: 'autonomo', label: 'Autônomo' },
                    { id: 'desempregado', label: 'Buscando' },
                  ].map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setVinculo(v.id as any)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors ${
                        vinculo === v.id 
                          ? 'bg-primary/10 border-primary text-primary' 
                          : 'bg-muted border-border text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {(vinculo === 'clt' || vinculo === 'pj') && (
                <div className="space-y-3 pt-4 border-t border-border">
                  <label className="text-xs font-bold text-muted-foreground block">Benefícios</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'VA', value: valeAlimentacao, setter: setValeAlimentacao },
                      { label: 'VR', value: valeRefeicao, setter: setValeRefeicao },
                      { label: 'VT', value: valeTransporte, setter: setValeTransporte },
                    ].map((item, idx) => (
                      <div key={idx}>
                        <label className="text-[10px] font-medium text-muted-foreground mb-1 block">{item.label}</label>
                        <input 
                          type="number" 
                          value={item.value}
                          onChange={(e) => item.setter(e.target.value)}
                          placeholder="R$ 0"
                          className="w-full h-9 rounded-lg bg-muted/50 border border-border px-2 text-xs font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-4 border-t border-border">
                <label className="text-xs font-bold text-muted-foreground block">Gastos Base Mensais (pagos via débito/pix)</label>
                <div className="space-y-2">
                    {[
                      { label: '🏡 Moradia & Contas Fixas', value: moradia, setter: setMoradia },
                      { label: '🍔 Alimentação Base', value: alimentacaoFixo, setter: setAlimentacaoFixo },
                      { label: '🚌 Transporte Base', value: transporteFixo, setter: setTransporteFixo },
                      { label: '🎭 Assinaturas Base', value: assinaturasFixo, setter: setAssinaturasFixo },
                      { label: '💸 Outros Base', value: outrosFixos, setter: setOutrosFixos },
                    ].map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <label className="text-[11px] font-medium text-muted-foreground w-1/2">{item.label}</label>
                        <div className="relative w-1/2">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">R$</span>
                          <input 
                            type="number" 
                            value={item.value}
                            onChange={(e) => item.setter(e.target.value)}
                            placeholder="0"
                            className="w-full h-9 rounded-lg bg-muted/50 border border-border pl-7 pr-2 text-xs font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-border">
                <label className="text-xs font-bold text-muted-foreground block">Dívidas Ativas e Atrasos</label>
                <div className="space-y-2">
                    {[
                      { label: '💳 Cartão em Atraso/Rotativo', value: cartaoAtraso, setter: setCartaoAtraso },
                      { label: '🏦 Empréstimos (Valor Restante)', value: emprestimos, setter: setEmprestimos },
                      { label: '📦 Parcelamentos (Valor Restante)', value: parcelamentos, setter: setParcelamentos },
                    ].map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <label className="text-[11px] font-medium text-muted-foreground w-1/2">{item.label}</label>
                        <div className="relative w-1/2">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">R$</span>
                          <input 
                            type="number" 
                            value={item.value}
                            onChange={(e) => item.setter(e.target.value)}
                            placeholder="0"
                            className="w-full h-9 rounded-lg bg-muted/50 border border-border pl-7 pr-2 text-xs font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-xs font-bold text-muted-foreground block">Suas Metas Financeiras</label>
                  <button type="button" onClick={addMeta} className="text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-md">+ Nova Meta</button>
                </div>
                
                <div className="space-y-4">
                  {metas.map((meta) => (
                    <div key={meta.id} className={`p-3 border rounded-xl relative ${meta.isPrincipal ? 'bg-primary/5 border-primary/30' : 'bg-muted/30 border-border'}`}>
                      <div className="absolute top-2 right-2 flex gap-2">
                        {!meta.isPrincipal && (
                           <button type="button" onClick={() => setPrincipalMeta(meta.id)} className="text-[10px] bg-card border px-2 py-0.5 rounded-md font-bold text-muted-foreground hover:text-primary transition-colors">Tornar Principal</button>
                        )}
                        {metas.length > 1 && (
                          <button type="button" onClick={() => removeMeta(meta.id)} className="text-destructive px-1 hover:bg-destructive/10 rounded"><X size={14}/></button>
                        )}
                      </div>
                      
                      <div className="mb-2 w-3/4">
                        <label className="text-[10px] font-bold text-muted-foreground">Título {meta.isPrincipal && '⭐ (Principal)'}</label>
                        <input 
                          type="text" 
                          value={meta.titulo}
                          onChange={(e) => updateMeta(meta.id, 'titulo', e.target.value)}
                          className="w-full h-8 text-sm bg-transparent border-b border-border focus:border-primary focus:outline-none"
                          placeholder="Ex: Reserva de Emergência"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-muted-foreground">Valor (R$)</label>
                          <input 
                            type="number" 
                            value={meta.valorObjetivo}
                            onChange={(e) => updateMeta(meta.id, 'valorObjetivo', Number(e.target.value))}
                            className="w-full h-8 text-sm bg-transparent border-b border-border focus:border-primary focus:outline-none"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-muted-foreground">Meses (Prazo)</label>
                          <input 
                            type="number" 
                            value={meta.prazoMeses}
                            onChange={(e) => updateMeta(meta.id, 'prazoMeses', Number(e.target.value))}
                            className="w-full h-8 text-sm bg-transparent border-b border-border focus:border-primary focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={handleSave}
                className="w-full py-4 mt-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-md active:scale-95 transition-all"
              >
                Salvar e atualizar diagnóstico
              </button>
            </div>
          </section>

          {/* Histórico Financeiro */}
          <section className="px-5 mt-8 animate-pop-in" style={{ animationDelay: '0.4s' }}>
            <h3 className="text-sm font-bold text-secondary mb-4">Meu histórico</h3>
            <div className="relative border-l-2 border-muted ml-3 space-y-6 pb-4">
              {profile.historicoEventos.map((evento, i) => (
                <div key={evento.id} className="relative pl-5">
                  <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-card border-2 border-primary"></div>
                  <p className="text-sm font-medium text-secondary">{evento.mensagem}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(evento.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </p>
                </div>
              ))}
              {profile.historicoEventos.length === 0 && (
                <p className="text-sm text-muted-foreground pl-5">Nenhum evento registrado ainda.</p>
              )}
            </div>
          </section>

          {/* Reset App Button */}
          <section className="px-5 mt-8 mb-12 animate-pop-in" style={{ animationDelay: '0.5s' }}>
            <button 
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-4 rounded-xl bg-destructive/10 text-destructive font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <LogOut size={18} /> Sair e Resetar App
            </button>
          </section>

        </div>

        {/* Modal de Confirmação de Reset */}
        {showResetConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-xl border border-border relative animate-in zoom-in-95 duration-200">
              <h3 className="font-bold text-lg text-secondary mb-2">Sair e Resetar?</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Tem certeza que deseja apagar todos os seus dados e voltar para a tela inicial? Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-muted text-secondary font-bold text-sm hover:bg-muted/80 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => {
                    setShowResetConfirm(false);
                    resetProfile();
                    navigate('/');
                  }}
                  className="flex-1 py-3 rounded-xl bg-destructive text-destructive-foreground font-bold text-sm hover:bg-destructive/90 transition-colors"
                >
                  Sim, resetar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Análise */}
        {showAnalysisModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-xl border border-border relative animate-in zoom-in-95 duration-200">
              <button 
                onClick={() => setShowAnalysisModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                  🦊
                </div>
                <div>
                  <h3 className="font-bold text-secondary">Análise do Finn</h3>
                  <p className="text-xs text-muted-foreground">Inteligência Artificial</p>
                </div>
              </div>

              {isAnalysisLoading ? (
                <div className="space-y-3 py-2">
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
                  <div className="h-4 bg-muted rounded animate-pulse w-full"></div>
                  <div className="h-4 bg-muted rounded animate-pulse w-5/6"></div>
                </div>
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {analysis}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
