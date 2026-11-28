export type ModuleId =
  | 'inicio'
  | 'calculadora'
  | 'clientes'
  | 'produtos'
  | 'estoque'
  | 'orcamento'
  | 'pedidos'
  | 'dashboard'
  | 'loja';

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  endereco: string;
  criadoEm: string;
}

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  descricao: string;
  criadoEm: string;
}

export type TipoMovimentacao = 'entrada' | 'saida';

export interface MovimentacaoEstoque {
  id: string;
  produtoId: string;
  produtoNome: string;
  quantidade: number;
  tipo: TipoMovimentacao;
  data: string; // YYYY-MM-DD
  observacao: string;
  criadoEm: string;
}

export type StatusPedido =
  | 'Pendente'
  | 'Em andamento'
  | 'Concluído'
  | 'Arquivado'
  | 'Cancelado';

export interface ItemPedido {
  id: string;
  produtoId?: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface DetalhesCalculoPedido {
  materialNome: string;
  pesoGramas: number;
  tempoHoras: number;
  custoTotal: number;
  margemLucro: number;
}

export interface Pedido {
  id: string;
  numero: string;
  clienteId?: string;
  clienteNome: string;
  clienteTelefone?: string;
  clienteEmail?: string;
  clienteEndereco?: string;
  itens: ItemPedido[];
  total: number;
  status: StatusPedido;
  origem: 'calculadora' | 'orcamento' | 'manual';
  cidade?: string;
  garantia?: string;
  condicoesPagamento?: string;
  chavePix?: string;
  descricao?: string;
  observacoes?: string;
  dataCriacao: string; // ISO string
  dataConclusao?: string; // ISO string
  detalhesCalculo?: DetalhesCalculoPedido;
}

export interface LojaInfo {
  nomeEmpresa: string;
  documento: string;
  email: string;
  telefone: string;
  cep: string;
  endereco: string;
  enderecoFiscal: string;
  assinaturaDataUrl: string;
}

export interface Material3D {
  id: string;
  nome: string;
  precoKg: number;
  categoria?: string;
}

export interface Calc3DConfig {
  valorImpressora: number;
  vidaUtilHoras: number;
  depreciacaoPorHoraManual: number;
  usarDepreciacaoAutomatica: boolean;
  potenciaWatts: number;
  tarifaKwh: number;
  consumoComponentesHora: number;
  percentualManutencao: number;
  percentualFalhas: number;
  percentualAcabamento: number;
  taxaFixa: number;
  margemLucroPadrao: number;
}

export interface CalculoInput {
  nomePeca: string;
  pesoGramas: number;
  materialId: string;
  materialNome: string;
  precoFilamentoKg: number;
  horas: number;
  minutos: number;
  depreciacaoHora: number;
  potenciaWatts: number;
  tarifaKwh: number;
  consumoComponentesHora: number;
  percentualManutencao: number;
  percentualFalhas: number;
  percentualAcabamento: number;
  taxaFixa: number;
  margemLucro: number;
}

export interface CalculoResultado {
  tempoTotalHoras: number;
  custoMaterial: number;
  custoEnergia: number;
  custoDepreciacao: number;
  custoComponentes: number;
  baseOperacional: number;
  custoManutencao: number;
  custoFalhas: number;
  custoAcabamento: number;
  taxaFixa: number;
  custoTotal: number;
  precoSugerido: number;
  lucroEstimado: number;
  custoPorGrama: number;
}

export interface OrcamentoDraft {
  clienteId: string;
  clienteNome: string;
  clienteTelefone: string;
  clienteEmail: string;
  clienteEndereco: string;
  itens: ItemPedido[];
  cidade: string;
  garantia: string;
  condicoesPagamento: string;
  chavePix: string;
  descricao: string;
  observacoes: string;
}
