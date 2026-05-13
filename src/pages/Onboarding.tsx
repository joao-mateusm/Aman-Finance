import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coins, ArrowLeft, Home, Plane, ShieldAlert, TrendingDown, GraduationCap, Sparkles, Building2, Car, PiggyBank, UploadCloud, Loader2, FileText } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { ProgressBar } from '../components/ProgressBar';
import { useProfile } from '../context/ProfileContext';
import { extractInvoiceFromPDF } from '../lib/pdfExtractor';

export function Onboarding() {
  const navigate = useNavigate();
  const { profile, atualizarPerfil } = useProfile();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);

  // Step 1 State (Dados pessoais)
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');

  // Step 2 State (Renda)
  const [renda, setRenda] = useState('');
  const [vinculo, setVinculo] = useState<'clt' | 'pj' | 'autonomo' | 'desempregado' | ''>('');
  const [valeAlimentacao, setValeAlimentacao] = useState('');
  const [valeRefeicao, setValeRefeicao] = useState('');
  const [valeTransporte, setValeTransporte] = useState('');

  // Step 3 State (Gastos mensais)
  const [moradia, setMoradia] = useState('');
  const [alimentacao, setAlimentacao] = useState('');
  const [transporte, setTransporte] = useState('');
  const [assinaturas, setAssinaturas] = useState('');
  const [outrosGastos, setOutrosGastos] = useState('');

  // Step 4 State (Fatura do Cartão - Mês Atual)
  const [faturaTotal, setFaturaTotal] = useState<number | null>(null);
  const [faturaTransacoes, setFaturaTransacoes] = useState<{data: string; descricao: string; valor: number; categoria: string}[]>([]);
  const [isAnalyzingInvoice, setIsAnalyzingInvoice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [faturaDetalhada, setFaturaDetalhada] = useState<{
    alimentacao: number, 
    transporte: number, 
    moradia: number, 
    assinaturas: number, 
    outros: number,
    saude?: number,
    educacao?: number,
    viagens?: number,
    comprasOnline?: number,
    lazer?: number
  }>();

  // Step 5 State (Dívidas de Meses Anteriores/Empréstimos/Parcelamentos)
  const [cartaoCredito, setCartaoCredito] = useState('');
  const [emprestimos, setEmprestimos] = useState('');
  const [parcelamentos, setParcelamentos] = useState('');

  const handleInvoiceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzingInvoice(true);
    
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        const transacoes = await extractInvoiceFromPDF(base64);
        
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
        let total = 0;

        transacoes.forEach(t => {
          total += t.valor;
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

        setFaturaTotal(total);
        setFaturaTransacoes(transacoes);
        setFaturaDetalhada({
          alimentacao: sumAlimentacao,
          transporte: sumTransporte,
          moradia: sumMoradia,
          assinaturas: sumAssinaturas,
          saude: sumSaude,
          viagens: sumViagens,
          educacao: sumEducacao,
          comprasOnline: sumComprasOnline,
          lazer: sumLazer,
          outros: sumOutros
        });
        
        alert('Fatura lida com sucesso! O valor total foi preenchido. Os gastos serão categorizados no seu painel.');
      } catch (error) {
        console.error('Error analyzing PDF:', error);
        alert('Erro ao analisar a fatura. Verifique se a chave da API do Gemini está configurada e se o PDF é válido.');
      } finally {
        setIsAnalyzingInvoice(false);
      }
    };
    reader.onerror = () => {
      console.error('Error reading file');
      alert('Erro ao ler o arquivo.');
      setIsAnalyzingInvoice(false);
    };
  };

  // Step 6 State (Reserva financeira)
  const [reserva, setReserva] = useState('');

  // Step 7 State (Objetivo financeiro)
  const [objetivo, setObjetivo] = useState('');
  const [customObjetivo, setCustomObjetivo] = useState('');
  const [valorObjetivo, setValorObjetivo] = useState('');

  useEffect(() => {
    if (profile.diagnosticoGerado) {
      navigate('/dashboard');
    }
  }, [profile.diagnosticoGerado, navigate]);

  const handleNext = () => {
    if (step === 7) {
      // Clear caches so that new name/data will trigger new messages
      localStorage.removeItem('finn_welcome_message');
      sessionStorage.removeItem('gemini_alerts');
      sessionStorage.removeItem('gemini_alerts_v3');
      for (let key in sessionStorage) {
        if (key.startsWith('gemini_alerts')) {
          sessionStorage.removeItem(key);
        }
      }

      atualizarPerfil({
        nome,
        idade: Number(idade) || 0,
        rendaMensal: Number(renda) || 0,
        vinculoTrabalhista: vinculo,
        beneficios: {
          valeAlimentacao: Number(valeAlimentacao) || 0,
          valeRefeicao: Number(valeRefeicao) || 0,
          valeTransporte: Number(valeTransporte) || 0,
        },
        gastos: {
          moradia: Number(moradia) || 0,
          alimentacao: Number(alimentacao) || 0,
          transporte: Number(transporte) || 0,
          assinaturas: Number(assinaturas) || 0,
          outros: Number(outrosGastos) || 0,
        },
        dividas: {
          cartaoCredito: Number(cartaoCredito) || 0,
          emprestimos: Number(emprestimos) || 0,
          parcelamentos: Number(parcelamentos) || 0,
        },
        faturaDetalhada,
        // @ts-ignore - passing to be merged into historicoMeses
        transacoes: faturaTransacoes.length > 0 ? faturaTransacoes : undefined,
        reservaFinanceira: Number(reserva) || 0,
        objetivoFinanceiro: objetivo === 'Outro' ? customObjetivo : objetivo,
        valorObjetivo: Number(valorObjetivo) || 0,
        onboardingCompleted: true,
      });
      navigate('/diagnostico');
    } else {
      setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7);
    } else {
      navigate('/');
    }
  };

  const isStep1Valid = nome.trim() !== '' && idade.trim() !== '';
  const isStep2Valid = renda.trim() !== '' && vinculo !== '';
  const isStep3Valid = true; // Optional
  const isStep4Valid = true; // Optional
  const isStep5Valid = true; // Optional
  const isStep6Valid = reserva.trim() !== '';
  const isStep7Valid = objetivo !== '' && (objetivo !== 'Outro' || customObjetivo.trim() !== '') && valorObjetivo.trim() !== '';

  const isCurrentStepValid = () => {
    switch (step) {
      case 1: return isStep1Valid;
      case 2: return isStep2Valid;
      case 3: return isStep3Valid;
      case 4: return isStep4Valid;
      case 5: return isStep5Valid;
      case 6: return isStep6Valid;
      case 7: return isStep7Valid;
      default: return false;
    }
  };

  const GOALS = [
    { id: 'Casa própria', icon: <Home size={20} />, label: 'Casa própria' },
    { id: 'Apartamento', icon: <Building2 size={20} />, label: 'Apartamento' },
    { id: 'Carro novo', icon: <Car size={20} />, label: 'Carro novo' },
    { id: 'Viagem', icon: <Plane size={20} />, label: 'Viagem' },
    { id: 'Reserva de emergência', icon: <ShieldAlert size={20} />, label: 'Reserva de emergência' },
    { id: 'Quitar dívidas', icon: <TrendingDown size={20} />, label: 'Quitar dívidas' },
    { id: 'Estudos', icon: <GraduationCap size={20} />, label: 'Estudos' },
    { id: 'Outro', icon: <Sparkles size={20} />, label: 'Outro' },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header / Progress */}
        <div className="px-6 pt-6 pb-2 flex items-center gap-3">
          <button 
            onClick={handleBack}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <ProgressBar currentStep={step} totalSteps={7} />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-hide p-6 flex flex-col relative pb-32">
          
          {/* STEP 1 */}
          {step === 1 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Dados pessoais</h2>
                <p className="text-muted-foreground text-sm">Vamos começar com o básico.</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Nome</label>
                  <input 
                    type="text" 
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Como você quer ser chamado(a)?"
                    className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Idade</label>
                  <input 
                    type="number" 
                    value={idade}
                    onChange={(e) => setIdade(e.target.value)}
                    placeholder="Sua idade"
                    className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Renda e Trabalho</h2>
                <p className="text-muted-foreground text-sm">Como você ganha dinheiro?</p>
              </div>

              <div className="space-y-5">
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
                        className={`py-2 px-3 rounded-xl text-sm font-bold border transition-colors ${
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

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Renda mensal líquida</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                    <input 
                      type="number" 
                      value={renda}
                      onChange={(e) => setRenda(e.target.value)}
                      placeholder="0"
                      className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1.5 px-1">
                    Valor líquido (o que cai na conta)
                  </p>
                </div>

                {(vinculo === 'clt' || vinculo === 'pj') && (
                  <div className="space-y-4 pt-2 border-t border-border">
                    <label className="text-xs font-bold text-muted-foreground block">Benefícios (Opcional)</label>
                    
                    {[
                      { label: 'Vale Alimentação (VA)', value: valeAlimentacao, setter: setValeAlimentacao },
                      { label: 'Vale Refeição (VR)', value: valeRefeicao, setter: setValeRefeicao },
                      { label: 'Vale Transporte (VT)', value: valeTransporte, setter: setValeTransporte },
                    ].map((item, idx) => (
                      <div key={idx}>
                        <label className="text-[11px] font-medium text-muted-foreground mb-1 block">{item.label}</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">R$</span>
                          <input 
                            type="number" 
                            value={item.value}
                            onChange={(e) => item.setter(e.target.value)}
                            placeholder="0"
                            className="w-full h-9 rounded-lg bg-muted/50 border border-border pl-8 pr-3 text-xs font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Gastos Fixos Mensais</h2>
                <p className="text-muted-foreground text-sm">Contas e boletos que você paga todo mês.</p>
              </div>

              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
                  <p className="text-xs text-amber-800 font-medium text-center">
                    ⚠️ Preencha abaixo os gastos da sua base mensal (pagos via Pix/Boleto). O Finn analisará seus <strong>gastos variáveis</strong> na próxima etapa com o upload da fatura.
                  </p>
                </div>

                {[
                  { label: 'Moradia (Aluguel, Condomínio)', value: moradia, setter: setMoradia },
                  { label: 'Alimentação (Mercado, Padaria local)', value: alimentacao, setter: setAlimentacao },
                  { label: 'Transporte (Combustível, Passagens)', value: transporte, setter: setTransporte },
                  { label: 'Assinaturas (Apenas no pix/boleto)', value: assinaturas, setter: setAssinaturas },
                  { label: 'Outros gastos fixos', value: outrosGastos, setter: setOutrosGastos },
                ].map((item, idx) => (
                  <div key={idx}>
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">{item.label}</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                      <input 
                        type="number" 
                        value={item.value}
                        onChange={(e) => item.setter(e.target.value)}
                        placeholder="0"
                        className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Fatura do Cartão (Mês Atual)</h2>
                <p className="text-muted-foreground text-sm">Organize seus gastos variáveis de crédito deste mês.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 mb-2">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-secondary">Análise de Fatura com IA</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Faça upload do PDF da sua fatura atual. O Finn vai ler e categorizar tudo automaticamente para você!
                      </p>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleInvoiceUpload}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAnalyzingInvoice}
                    className="w-full py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isAnalyzingInvoice ? (
                      <><Loader2 size={16} className="animate-spin" /> Analisando fatura...</>
                    ) : (
                      <><UploadCloud size={16} /> Subir PDF da Fatura</>
                    )}
                  </button>
                  
                  {faturaTotal !== null && (
                    <div className="mt-4 p-3 bg-white/50 dark:bg-black/20 rounded-xl border border-primary/10 flex flex-col gap-1">
                      <span className="text-xs font-bold text-muted-foreground text-center">Fatura Processada</span>
                      <span className="text-lg font-bold text-primary text-center">R$ {faturaTotal.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Dívidas em Atraso</h2>
                <p className="text-muted-foreground text-sm">O que ficou pendente de outros meses?</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Cartão em Atraso (De meses passados / Parcelamento)</label>
                  <p className="text-[10px] text-muted-foreground mb-2">Não preencha com o valor da fatura do mês atual.</p>
                  <div className="relative mb-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                    <input 
                      type="number" 
                      value={cartaoCredito}
                      onChange={(e) => setCartaoCredito(e.target.value)}
                      placeholder="0"
                      className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                </div>

                {[
                  { label: 'Empréstimos (Valor Restante)', value: emprestimos, setter: setEmprestimos },
                  { label: 'Parcelamentos (Valor Restante)', value: parcelamentos, setter: setParcelamentos },
                ].map((item, idx) => (
                  <div key={idx}>
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">{item.label}</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                      <input 
                        type="number" 
                        value={item.value}
                        onChange={(e) => item.setter(e.target.value)}
                        placeholder="0"
                        className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6 */}
          {step === 6 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Reserva financeira</h2>
                <p className="text-muted-foreground text-sm">Quanto você já possui guardado?</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Valor guardado</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                    <input 
                      type="number" 
                      value={reserva}
                      onChange={(e) => setReserva(e.target.value)}
                      placeholder="0"
                      className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7 */}
          {step === 7 && (
            <div className="flex flex-col flex-1 animate-slide-left">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-secondary mb-2">Objetivo financeiro</h2>
                <p className="text-muted-foreground text-sm">O que você quer conquistar?</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {GOALS.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => setObjetivo(goal.id)}
                      className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 text-center transition-all ${
                        objetivo === goal.id
                          ? 'bg-primary/10 border-primary text-primary'
                          : 'bg-card border-border text-muted-foreground hover:border-primary/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className={`p-2 rounded-full ${objetivo === goal.id ? 'bg-primary/20' : 'bg-muted'}`}>
                        {goal.icon}
                      </div>
                      <span className="text-xs font-bold leading-tight">{goal.label}</span>
                    </button>
                  ))}
                </div>

                {objetivo === 'Outro' && (
                  <div className="animate-fade-in mt-4">
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Qual o seu objetivo?</label>
                    <input 
                      type="text" 
                      value={customObjetivo}
                      onChange={(e) => setCustomObjetivo(e.target.value)}
                      placeholder="Descreva seu objetivo..."
                      className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                )}

                {objetivo !== '' && (
                  <div className="animate-fade-in mt-4">
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Qual valor você quer juntar para isso?</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">R$</span>
                      <input 
                        type="number" 
                        value={valorObjetivo}
                        onChange={(e) => setValorObjetivo(e.target.value)}
                        placeholder="0"
                        className="w-full h-11 rounded-xl bg-muted border border-border pl-10 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Bottom Action */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-background via-background to-transparent flex flex-col gap-2">
          <button 
            onClick={handleNext}
            disabled={!isCurrentStepValid()}
            className="w-full py-4 rounded-2xl font-bold text-sm bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {step === 7 ? 'Ver meu diagnóstico →' : 'Continuar →'}
          </button>
        </div>

      </div>
    </div>
  );
}
