import { UserProfile } from './userProfile';

export function getProactiveNotification(profile: UserProfile): string | null {
  const now = new Date();
  const dia = now.getDate();
  const hora = now.getHours();
  const mesAtual = now.toLocaleString('pt-BR', { month: 'long' });

  // Início do mês: planejamento
  if (dia <= 3) {
    return `💡 Início de mês: já definiu quanto vai guardar em ${mesAtual}?`;
  }

  // Meio do mês: check-in
  if (dia === 15) {
    const totalGastos = profile.gastos.moradia + profile.gastos.alimentacao + profile.gastos.transporte + profile.gastos.assinaturas + profile.gastos.outros;
    const orcamento = profile.rendaMensal * 0.7; // Exemplo
    const percentual = Math.round((totalGastos / 2) / orcamento * 100);
    return `📊 Metade do mês! Você gastou ${percentual}% do seu orçamento. No caminho certo.`;
  }

  // Final do mês: previsão
  if (dia >= 25) {
    const diasRestantes = 30 - dia;
    const totalGastos = profile.gastos.moradia + profile.gastos.alimentacao + profile.gastos.transporte + profile.gastos.assinaturas + profile.gastos.outros;
    const projecaoFinal = totalGastos * 4.3; // Simplificado
    return `⚠️ Faltam ${diasRestantes} dias pro mês fechar. Projeção: R$ ${Math.round(projecaoFinal).toLocaleString('pt-BR')} gastos.`;
  }

  // Manhã: motivação
  if (hora >= 7 && hora <= 9) {
    return `🌅 Bom dia, ${profile.nome}! Não esqueça de registrar seus gastos hoje.`;
  }

  return null;
}
