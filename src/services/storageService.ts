import {
  Calc3DConfig,
  Cliente,
  LojaInfo,
  Material3D,
  MovimentacaoEstoque,
  Pedido,
  Produto,
} from '../types';
import { DEFAULT_CALC_CONFIG, DEFAULT_MATERIAIS } from './calculatorEngine';

export const STORAGE_KEYS = {
  clientes: 'clientes',
  produtos: 'produtos',
  estoque: 'estoque',
  pedidos: 'pedidos',
  loja_info: 'loja_info',
  calc3d_configs: 'calc3d_configs',
  calc3d_materiais: 'calc3d_materiais',
} as const;

export const DEFAULT_LOJA_INFO: LojaInfo = {
  nomeEmpresa: '',
  documento: '',
  email: '',
  telefone: '',
  cep: '',
  endereco: '',
  enderecoFiscal: '',
  assinaturaDataUrl: '',
};

const CLEAN_MIGRATION_FLAG = 'forja3d_clean_state_v1';

const LEGACY_DEMO_IDS = {
  clientes: new Set(['cli-1', 'cli-2', 'cli-3']),
  produtos: new Set(['prod-1', 'prod-2', 'prod-3', 'prod-4']),
  estoque: new Set(['est-1', 'est-2', 'est-3', 'est-4']),
  pedidos: new Set(['ped-1001', 'ped-1002', 'ped-1003']),
  materiais: new Set([
    'mat-pla',
    'mat-petg',
    'mat-abs',
    'mat-tpu',
    'mat-pla-silk',
    'mat-pa-cf',
  ]),
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private browsing guard
  }
}

export function initializeDefaultSeedIfNeeded(): void {
  // Remove any previously seeded example records from earlier builds once
  if (window.localStorage.getItem(CLEAN_MIGRATION_FLAG) !== 'done') {
    const existingClientes = safeRead<Cliente[]>(STORAGE_KEYS.clientes, []);
    if (existingClientes.some((c) => LEGACY_DEMO_IDS.clientes.has(c.id))) {
      safeWrite(
        STORAGE_KEYS.clientes,
        existingClientes.filter((c) => !LEGACY_DEMO_IDS.clientes.has(c.id))
      );
    }

    const existingProdutos = safeRead<Produto[]>(STORAGE_KEYS.produtos, []);
    if (existingProdutos.some((p) => LEGACY_DEMO_IDS.produtos.has(p.id))) {
      safeWrite(
        STORAGE_KEYS.produtos,
        existingProdutos.filter((p) => !LEGACY_DEMO_IDS.produtos.has(p.id))
      );
    }

    const existingEstoque = safeRead<MovimentacaoEstoque[]>(STORAGE_KEYS.estoque, []);
    if (existingEstoque.some((e) => LEGACY_DEMO_IDS.estoque.has(e.id))) {
      safeWrite(
        STORAGE_KEYS.estoque,
        existingEstoque.filter((e) => !LEGACY_DEMO_IDS.estoque.has(e.id))
      );
    }

    const existingPedidos = safeRead<Pedido[]>(STORAGE_KEYS.pedidos, []);
    if (existingPedidos.some((p) => LEGACY_DEMO_IDS.pedidos.has(p.id))) {
      safeWrite(
        STORAGE_KEYS.pedidos,
        existingPedidos.filter((p) => !LEGACY_DEMO_IDS.pedidos.has(p.id))
      );
    }

    const existingMateriais = safeRead<Material3D[]>(STORAGE_KEYS.calc3d_materiais, []);
    if (existingMateriais.some((m) => LEGACY_DEMO_IDS.materiais.has(m.id))) {
      safeWrite(
        STORAGE_KEYS.calc3d_materiais,
        existingMateriais.filter((m) => !LEGACY_DEMO_IDS.materiais.has(m.id))
      );
    }

    const existingLoja = safeRead<LojaInfo | null>(STORAGE_KEYS.loja_info, null);
    if (
      existingLoja &&
      existingLoja.nomeEmpresa === 'Forja 3D Soluções Aditivas' &&
      existingLoja.email === 'contato@forja3d.com.br'
    ) {
      safeWrite(STORAGE_KEYS.loja_info, DEFAULT_LOJA_INFO);
    }

    const existingCfg = safeRead<Calc3DConfig | null>(STORAGE_KEYS.calc3d_configs, null);
    if (
      existingCfg &&
      existingCfg.valorImpressora === 3800 &&
      existingCfg.vidaUtilHoras === 3000 &&
      existingCfg.margemLucroPadrao === 120
    ) {
      safeWrite(STORAGE_KEYS.calc3d_configs, DEFAULT_CALC_CONFIG);
    }

    try {
      window.localStorage.setItem(CLEAN_MIGRATION_FLAG, 'done');
    } catch {
      // ignore
    }
  }

  // Ensure all required keys exist cleanly without any example data
  if (window.localStorage.getItem(STORAGE_KEYS.clientes) === null) {
    safeWrite(STORAGE_KEYS.clientes, []);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.produtos) === null) {
    safeWrite(STORAGE_KEYS.produtos, []);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.estoque) === null) {
    safeWrite(STORAGE_KEYS.estoque, []);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.pedidos) === null) {
    safeWrite(STORAGE_KEYS.pedidos, []);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.loja_info) === null) {
    safeWrite(STORAGE_KEYS.loja_info, DEFAULT_LOJA_INFO);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.calc3d_configs) === null) {
    safeWrite(STORAGE_KEYS.calc3d_configs, DEFAULT_CALC_CONFIG);
  }
  if (window.localStorage.getItem(STORAGE_KEYS.calc3d_materiais) === null) {
    safeWrite(STORAGE_KEYS.calc3d_materiais, DEFAULT_MATERIAIS);
  }
}

export const storageService = {
  getClientes: (): Cliente[] => safeRead<Cliente[]>(STORAGE_KEYS.clientes, []),
  saveClientes: (data: Cliente[]) => safeWrite(STORAGE_KEYS.clientes, data),

  getProdutos: (): Produto[] => safeRead<Produto[]>(STORAGE_KEYS.produtos, []),
  saveProdutos: (data: Produto[]) => safeWrite(STORAGE_KEYS.produtos, data),

  getEstoque: (): MovimentacaoEstoque[] =>
    safeRead<MovimentacaoEstoque[]>(STORAGE_KEYS.estoque, []),
  saveEstoque: (data: MovimentacaoEstoque[]) => safeWrite(STORAGE_KEYS.estoque, data),

  getPedidos: (): Pedido[] => safeRead<Pedido[]>(STORAGE_KEYS.pedidos, []),
  savePedidos: (data: Pedido[]) => safeWrite(STORAGE_KEYS.pedidos, data),

  getLojaInfo: (): LojaInfo => safeRead<LojaInfo>(STORAGE_KEYS.loja_info, DEFAULT_LOJA_INFO),
  saveLojaInfo: (data: LojaInfo) => safeWrite(STORAGE_KEYS.loja_info, data),

  getCalcConfigs: (): Calc3DConfig =>
    safeRead<Calc3DConfig>(STORAGE_KEYS.calc3d_configs, DEFAULT_CALC_CONFIG),
  saveCalcConfigs: (data: Calc3DConfig) => safeWrite(STORAGE_KEYS.calc3d_configs, data),

  getMateriais: (): Material3D[] =>
    safeRead<Material3D[]>(STORAGE_KEYS.calc3d_materiais, DEFAULT_MATERIAIS),
  saveMateriais: (data: Material3D[]) => safeWrite(STORAGE_KEYS.calc3d_materiais, data),
};
