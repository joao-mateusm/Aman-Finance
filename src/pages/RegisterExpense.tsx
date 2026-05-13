import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Delete, AlertTriangle, CalendarDays } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';

const CATEGORIES = [
  { id: 'alimentacao', emoji: '🍔', label: 'Alimentação' },
  { id: 'transporte', emoji: '🚗', label: 'Transporte' },
  { id: 'lazer', emoji: '🎮', label: 'Lazer' },
  { id: 'mercado', emoji: '🛒', label: 'Mercado' },
  { id: 'comprasOnline', emoji: '🛍️', label: 'Compras Online' },
  { id: 'contas', emoji: '⚡', label: 'Contas Fixas' },
  { id: 'viagens', emoji: '✈️', label: 'Viagens' },
  { id: 'saude', emoji: '💊', label: 'Saúde' },
  { id: 'educacao', emoji: '📚', label: 'Educação' },
  { id: 'outro', emoji: '📦', label: 'Outro' },
];

const FINN_MESSAGES: Record<string, string> = {
  default: 'Registre seus gastos para ter mais controle! 📊',
  alimentacao: 'Bom registro! Acompanhar alimentação faz diferença. 👏',
  transporte: 'Transporte registrado! Continue acompanhando. 🚗',
  lazer: 'Lazer é importante — o segredo é equilíbrio. ⚖️',
  mercado: 'Mercado registrado! Boa prática acompanhar. ✅',
  comprasOnline: 'Cada compra anotada é mais controle! 📊',
  contas: 'Contas fixas anotadas. Serão refletidas como base em todos os meses! 📋',
  viagens: 'Pé na estrada! Viagens planejadas são sempre melhores. ✈️',
  saude: 'Saúde em primeiro lugar! Bom investimento. 💊',
  educacao: 'Investir em si mesmo é o melhor caminho! 📚',
  outro: 'Manter controle é o caminho. 💪',
};

export function RegisterExpense() {
  const navigate = useNavigate();
  const { profile, updateProfile, atualizarStreakDiario } = useProfile();
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const handleKeyPress = (key: string) => {
    if (key === 'del') {
      setAmount((prev) => prev.slice(0, -1));
    } else if (key !== '.') {
      setAmount((prev) => {
        if (prev === '0' && key === '0') return prev;
        if (prev === '0' && key !== '0') return key;
        if (prev.length >= 8) return prev;
        return prev + key;
      });
    }
  };

  const formatCurrency = (value: string) => {
    if (!value) return '0,00';
    const numericValue = parseInt(value, 10);
    const floatValue = numericValue / 100;
    return floatValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleConfirm = () => {
    if (!category || !amount) return;

    const numericValue = parseInt(amount, 10) / 100;
    
    // Map local categories to profile.gastos categories
    let profileCategory: string = 'outros';
    if (category === 'alimentacao' || category === 'mercado') profileCategory = 'alimentacao';
    else if (category === 'transporte') profileCategory = 'transporte';
    else if (category === 'contas') profileCategory = 'moradia'; // contas fixas goes to base
    else if (category === 'lazer') profileCategory = 'lazer';
    else if (category === 'comprasOnline') profileCategory = 'comprasOnline';
    else if (category === 'viagens') profileCategory = 'viagens';
    else if (category === 'saude') profileCategory = 'saude';
    else if (category === 'educacao') profileCategory = 'educacao';
    
    // Identifica se é um gasto base ("Fixo") - aplica a todos os meses
    const isFixedBaseExpense = ['moradia'].includes(profileCategory);

    if (isFixedBaseExpense) {
      updateProfile({
        gastos: {
          ...profile.gastos,
          [profileCategory]: profile.gastos[profileCategory as keyof typeof profile.gastos] + numericValue
        }
      });
    } else {
      // Atualiza apenas o mês selecionado
      const targetMonthData = profile.historicoMeses?.[selectedMonth]?.faturaDetalhada || {
        alimentacao: 0, transporte: 0, moradia: 0, assinaturas: 0, outros: 0
      };

      updateProfile({
        historicoMeses: {
          ...profile.historicoMeses,
          [selectedMonth]: {
            ...profile.historicoMeses?.[selectedMonth],
            faturaDetalhada: {
              ...targetMonthData,
              [profileCategory]: (targetMonthData[profileCategory as keyof typeof targetMonthData] || 0) + numericValue
            },
            transacoes: [
              ...(profile.historicoMeses?.[selectedMonth]?.transacoes || []),
              {
                data: new Date().toISOString(),
                descricao: description,
                valor: numericValue,
                categoria: profileCategory
              }
            ]
          }
        }
      });
    }

    atualizarStreakDiario();

    setIsSuccess(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  const generateMonthOptions = () => {
    const options = [];
    const d = new Date();
    d.setMonth(d.getMonth() - 3); // last 3 months
    for (let i = 0; i < 6; i++) { // up to 2 months ahead
      const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${d.toLocaleString('pt-BR', { month: 'long' })} ${d.getFullYear()}`;
      options.push({ value: val, label: label.charAt(0).toUpperCase() + label.slice(1) });
      d.setMonth(d.getMonth() + 1);
    }
    return options;
  };

  const finnMsg = category ? FINN_MESSAGES[category] : FINN_MESSAGES.default;
  const isFormValid = amount.length > 0 && parseInt(amount, 10) > 0 && category !== null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Success Overlay */}
        {isSuccess && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm">
            <div className="animate-bounce-in flex flex-col items-center text-center">
              <h2 className="text-4xl font-bold text-success">+20 pts ✅</h2>
              <p className="text-sm text-muted-foreground mt-3 font-medium">Gasto registrado!</p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col pb-24">
          {/* Header */}
          <header className="flex items-center justify-between p-5 pb-2 animate-slide-down">
            <button 
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="text-center">
              <h1 className="text-lg font-bold text-secondary">Registrar Gasto</h1>
              <p className="text-xs font-semibold text-primary">+20 pts por registrar</p>
            </div>
            <div className="w-9" /> {/* Spacer for centering */}
          </header>

          {/* Mês Referência */}
          <div className="mx-5 mt-2 flex items-center justify-between bg-primary/5 p-3 rounded-xl border border-primary/20 animate-slide-down" style={{ animationDelay: '0.05s' }}>
             <div className="flex items-center gap-2 text-primary text-sm font-bold">
               <CalendarDays size={18} />
               Mês do gasto:
             </div>
             <select 
               value={selectedMonth}
               onChange={(e) => setSelectedMonth(e.target.value)}
               className="bg-transparent border-none text-primary font-bold text-sm focus:outline-none focus:ring-0 text-right cursor-pointer"
             >
               {generateMonthOptions().map(opt => (
                 <option key={opt.value} value={opt.value}>{opt.label}</option>
               ))}
             </select>
          </div>

          {/* Warning Banner se Conta Fixa */}
          {category === 'contas' && (
            <div className="mx-5 mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-start gap-2 animate-slide-down">
              <p className="text-[11px] text-indigo-800 font-medium leading-snug">
                As "Contas Fixas" compõem o seu custo de vida base (orçamento mensal) e são consideradas fixas para <strong>todos os meses</strong>.
              </p>
            </div>
          )}

          {/* Forma de Pagamento */}
          <div className="mx-5 mt-4 animate-pop-in" style={{ animationDelay: '0.05s' }}>
            <h3 className="text-sm font-bold text-secondary mb-2">Forma de Pagamento</h3>
            <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border bg-primary/10 border-primary text-primary">
              Pix / Débito
            </div>
          </div>

          {/* Warning Banner */}
          <div className="mx-5 mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 animate-slide-down">
            <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-800 font-medium leading-snug">
              <strong>Não registre gastos do cartão aqui!</strong> O Finn vai ler e categorizar tudo automaticamente quando você fizer o upload da sua fatura na tela inicial. Isso evita que seus gastos sejam contados duas vezes.
            </p>
          </div>

          {/* Display do Valor */}
          <div className="mx-5 mt-4 p-6 rounded-2xl bg-muted border border-border text-center animate-pop-in" style={{ animationDelay: '0.1s' }}>
            <span className="text-3xl font-bold text-foreground tracking-tight">
              R$ {formatCurrency(amount)}
              <span className="inline-block w-0.5 h-7 bg-primary ml-1 animate-pulse align-middle rounded-full"></span>
            </span>
          </div>

          {/* Numpad */}
          <div className="mx-5 mt-4 grid grid-cols-3 gap-2 animate-pop-in" style={{ animationDelay: '0.15s' }}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].map((key) => (
              <button
                key={key}
                onClick={() => handleKeyPress(key)}
                className={`h-12 rounded-xl border font-bold text-lg transition-all flex items-center justify-center ${
                  key === 'del'
                    ? 'bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20 active:scale-95'
                    : 'bg-muted text-foreground border-border hover:bg-muted/80 active:scale-95'
                }`}
              >
                {key === 'del' ? <Delete size={20} /> : key}
              </button>
            ))}
          </div>

          {/* Categorias */}
          <div className="mt-6 animate-pop-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-sm font-bold text-secondary px-5 mb-3">Categoria</h3>
            <div className="flex gap-2 overflow-x-auto pb-2 px-5 scrollbar-hide">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl border transition-all duration-200 ${
                      isSelected
                        ? 'border-primary bg-primary/5 scale-105 shadow-sm'
                        : 'border-border bg-card opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span className="text-2xl">{cat.emoji}</span>
                    <span className="text-[11px] font-semibold text-foreground">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Descrição */}
          <div className="px-5 mt-4 animate-pop-in" style={{ animationDelay: '0.25s' }}>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ex: almoço com amigos"
              className="w-full h-11 rounded-xl bg-muted border border-border px-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
          </div>

          {/* Finn Contextual */}
          <div className="px-5 mt-6 flex flex-col items-center justify-center animate-pop-in" style={{ animationDelay: '0.3s' }}>
            <p className="text-xs text-muted-foreground text-center px-4 mb-2">
              {finnMsg}
            </p>
            <FinnMascot 
              expression={category ? "happy" : "thinking"} 
              size={44} 
              animate={false}
            />
          </div>

          {/* Spacer to push button to bottom if needed */}
          <div className="flex-1" />
        </div>

        {/* Botão Confirmar Fixo no Rodapé */}
        <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border p-4 z-10">
          <button
            onClick={handleConfirm}
            disabled={!isFormValid}
            className="w-full h-12 rounded-xl font-bold bg-primary text-primary-foreground shadow-md transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            Confirmar Gasto
          </button>
        </div>
      </div>
    </div>
  );
}
