import React, { useState, useEffect } from 'react';

type PrazoCategory = 'curto' | 'medio' | 'longo' | 'personalizado';

interface GoalSelectorProps {
  prazoMeses: number;
  onChange: (meses: number) => void;
}

const CATEGORIES: { id: PrazoCategory; label: string; desc: string }[] = [
  { id: 'curto', label: 'Curto prazo', desc: '1–12m' },
  { id: 'medio', label: 'Médio prazo', desc: '1–5 anos' },
  { id: 'longo', label: 'Longo prazo', desc: '5–30 anos' },
  { id: 'personalizado', label: 'Personalizado', desc: 'qualquer' },
];

const OPTIONS = {
  curto: [3, 6, 9, 12],
  medio: [18, 24, 36, 48, 60],
  longo: [84, 120, 180, 240, 300, 360],
};

export function GoalSelector({ prazoMeses, onChange }: GoalSelectorProps) {
  const [category, setCategory] = useState<PrazoCategory>('medio');
  const [customValue, setCustomValue] = useState<string>(prazoMeses.toString());

  // Determine initial category based on prazoMeses
  useEffect(() => {
    if (OPTIONS.curto.includes(prazoMeses)) setCategory('curto');
    else if (OPTIONS.medio.includes(prazoMeses)) setCategory('medio');
    else if (OPTIONS.longo.includes(prazoMeses)) setCategory('longo');
    else setCategory('personalizado');
    setCustomValue(prazoMeses.toString());
  }, [prazoMeses]);

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomValue(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      onChange(num);
    }
  };

  const handleCustomStep = (step: number) => {
    const current = parseInt(customValue, 10) || 0;
    const next = Math.max(1, current + step);
    setCustomValue(next.toString());
    onChange(next);
  };

  const formatOptionLabel = (meses: number) => {
    if (meses < 12) return `${meses}m`;
    if (meses === 12) return '1 ano';
    if (meses === 18) return '18m';
    return `${meses / 12} anos`;
  };

  return (
    <div className="space-y-4">
      {/* Level 1: Categories */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-2 px-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`flex-shrink-0 flex flex-col items-center justify-center px-3 py-2 rounded-xl border transition-all ${
              category === cat.id
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-card border-border text-muted-foreground hover:border-primary/30'
            }`}
          >
            <span className="text-xs font-bold">{cat.label}</span>
            <span className="text-[10px] opacity-80">{cat.desc}</span>
          </button>
        ))}
      </div>

      {/* Level 2: Options */}
      <div className="min-h-[48px]">
        {category !== 'personalizado' ? (
          <div className="flex flex-wrap gap-2 animate-fade-in">
            {OPTIONS[category].map((meses) => (
              <button
                key={meses}
                onClick={() => onChange(meses)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                  prazoMeses === meses
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card text-foreground border-border hover:border-primary/30'
                }`}
              >
                {formatOptionLabel(meses)}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 animate-fade-in">
            <button 
              onClick={() => handleCustomStep(-1)}
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground font-bold hover:bg-muted/80"
            >
              -
            </button>
            <div className="flex-1 relative">
              <input
                type="number"
                value={customValue}
                onChange={handleCustomChange}
                className="w-full h-10 bg-card border border-border rounded-xl text-center font-bold text-foreground focus:outline-none focus:border-primary"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">meses</span>
            </div>
            <button 
              onClick={() => handleCustomStep(1)}
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground font-bold hover:bg-muted/80"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
