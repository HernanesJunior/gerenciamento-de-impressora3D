import { Calc3DConfig, CalculoInput, CalculoResultado, Material3D } from '../types';

export const DEFAULT_MATERIAIS: Material3D[] = [];

export const DEFAULT_CALC_CONFIG: Calc3DConfig = {
  valorImpressora: 0,
  vidaUtilHoras: 0,
  depreciacaoPorHoraManual: 0,
  usarDepreciacaoAutomatica: true,
  potenciaWatts: 0,
  tarifaKwh: 0,
  consumoComponentesHora: 0,
  percentualManutencao: 0,
  percentualFalhas: 0,
  percentualAcabamento: 0,
  taxaFixa: 0,
  margemLucroPadrao: 0,
};

export function calcularDepreciacaoHora(config: Calc3DConfig): number {
  if (config.usarDepreciacaoAutomatica) {
    if (!config.vidaUtilHoras || config.vidaUtilHoras <= 0) return 0;
    return Math.max(0, config.valorImpressora) / config.vidaUtilHoras;
  }
  return Math.max(0, config.depreciacaoPorHoraManual);
}

export function calcularCustoImpressao3D(input: CalculoInput): CalculoResultado {
  const peso = Math.max(0, input.pesoGramas);
  const precoKg = Math.max(0, input.precoFilamentoKg);
  const tempoTotalHoras = Math.max(0, input.horas) + Math.max(0, input.minutos) / 60;

  const custoMaterial = (peso / 1000) * precoKg;
  const custoEnergia = tempoTotalHoras * (Math.max(0, input.potenciaWatts) / 1000) * Math.max(0, input.tarifaKwh);
  const custoDepreciacao = tempoTotalHoras * Math.max(0, input.depreciacaoHora);
  const custoComponentes = tempoTotalHoras * Math.max(0, input.consumoComponentesHora);

  const baseOperacional = custoMaterial + custoEnergia + custoDepreciacao + custoComponentes;

  const custoManutencao = baseOperacional * (Math.max(0, input.percentualManutencao) / 100);
  const custoFalhas = baseOperacional * (Math.max(0, input.percentualFalhas) / 100);
  const custoAcabamento = baseOperacional * (Math.max(0, input.percentualAcabamento) / 100);
  const taxaFixa = Math.max(0, input.taxaFixa);

  const custoTotal =
    baseOperacional + custoManutencao + custoFalhas + custoAcabamento + taxaFixa;

  const precoSugerido = custoTotal * (1 + Math.max(0, input.margemLucro) / 100);
  const lucroEstimado = precoSugerido - custoTotal;
  const custoPorGrama = peso > 0 ? custoTotal / peso : 0;

  return {
    tempoTotalHoras,
    custoMaterial,
    custoEnergia,
    custoDepreciacao,
    custoComponentes,
    baseOperacional,
    custoManutencao,
    custoFalhas,
    custoAcabamento,
    taxaFixa,
    custoTotal,
    precoSugerido,
    lucroEstimado,
    custoPorGrama,
  };
}
