import React from 'react';

interface GoalPreviewProps {
  valorMeta: number;
  prazoMeses: number;
  rendaMensal: number;
  despesasFixas: number;
  mediaGastosMensais: number;
}

export function GoalPreview({ valorMeta, prazoMeses, rendaMensal, despesasFixas, mediaGastosMensais }: GoalPreviewProps) {
  const mensalidadeNecessaria = valorMeta / prazoMeses;
  const sobraAtual = rendaMensal - despesasFixas - mediaGastosMensais;
  const isPossible = mensalidadeNecessaria <= sobraAtual;
  const deficit = mensalidadeNecessaria - sobraAtual;

  const mesesAtingivel = sobraAtual > 0 ? Math.ceil(valorMeta / sobraAtual) : Infinity;
  const anosAtingivel = Math.floor(mesesAtingivel / 12);
  const mesesRestantesAtingivel = mesesAtingivel % 12;

  let atingivelText = '';
  if (sobraAtual > 0) {
    if (anosAtingivel > 0) {
      atingivelText = `${anosAtingivel} ano${anosAtingivel > 1 ? 's' : ''}`;
      if (mesesRestantesAtingivel > 0) {
        atingivelText += ` e ${mesesRestantesAtingivel} mês${mesesRestantesAtingivel > 1 ? 'es' : ''}`;
      }
    } else {
      atingivelText = `${mesesAtingivel} mês${mesesAtingivel > 1 ? 'es' : ''}`;
    }
  }

  const formatCurrency = (val: number) => 
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  return (
    <div className="bg-muted/50 rounded-2xl p-5 border border-border mt-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Entrada necessária</p>
          <p className="text-lg font-bold text-secondary">{formatCurrency(valorMeta)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground mb-1">Guardar por mês</p>
          <p className="text-lg font-bold text-primary">{formatCurrency(mensalidadeNecessaria)}</p>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-start gap-2">
          <span className="text-muted-foreground shrink-0 mt-0.5">💡</span>
          <p className="text-muted-foreground leading-snug">
            Com sua sobra atual de <strong className="text-foreground">{formatCurrency(sobraAtual)}/mês</strong>: 
            {sobraAtual > 0 ? (
              <span> atingível em <strong className="text-foreground">{atingivelText}</strong>.</span>
            ) : (
              <span className="text-destructive"> você não tem sobra no momento.</span>
            )}
          </p>
        </div>

        <div className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5">{isPossible ? '✅' : '⚠️'}</span>
          <p className={`leading-snug ${isPossible ? 'text-success font-medium' : 'text-amber-600 font-medium'}`}>
            {isPossible 
              ? 'Possível com o orçamento atual!' 
              : `Desafio: precisaria aumentar a poupança em ${formatCurrency(deficit)}/mês para este prazo.`}
          </p>
        </div>
      </div>
    </div>
  );
}
