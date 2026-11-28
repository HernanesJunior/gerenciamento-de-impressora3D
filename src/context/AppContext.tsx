import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Calc3DConfig,
  Cliente,
  LojaInfo,
  Material3D,
  ModuleId,
  MovimentacaoEstoque,
  Pedido,
  Produto,
  StatusPedido,
} from '../types';
import {
  initializeDefaultSeedIfNeeded,
  storageService,
} from '../services/storageService';
import { generateId } from '../utils/formatters';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;

  clientes: Cliente[];
  addCliente: (data: Omit<Cliente, 'id' | 'criadoEm'>) => Cliente;
  updateCliente: (id: string, data: Omit<Cliente, 'id' | 'criadoEm'>) => void;
  deleteCliente: (id: string) => void;

  produtos: Produto[];
  addProduto: (data: Omit<Produto, 'id' | 'criadoEm'>) => Produto;
  updateProduto: (id: string, data: Omit<Produto, 'id' | 'criadoEm'>) => void;
  deleteProduto: (id: string) => void;

  estoque: MovimentacaoEstoque[];
  saldosPorProduto: Record<string, number>;
  addMovimentacaoEstoque: (
    data: Omit<MovimentacaoEstoque, 'id' | 'criadoEm'>
  ) => void;
  deleteMovimentacaoEstoque: (id: string) => void;

  pedidos: Pedido[];
  addPedido: (
    data: Omit<Pedido, 'id' | 'numero' | 'dataCriacao'> & { dataCriacao?: string }
  ) => Pedido;
  updatePedidoStatus: (id: string, status: StatusPedido) => void;
  deletePedido: (id: string) => void;

  lojaInfo: LojaInfo;
  saveLojaInfo: (info: LojaInfo) => void;

  calcConfigs: Calc3DConfig;
  saveCalcConfigs: (cfg: Calc3DConfig) => void;

  materiais: Material3D[];
  addMaterial: (mat: Omit<Material3D, 'id'>) => Material3D;
  updateMaterial: (id: string, mat: Omit<Material3D, 'id'>) => void;
  deleteMaterial: (id: string) => void;

  toasts: ToastMessage[];
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeModule, setActiveModule] = useState<ModuleId>('inicio');
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [estoque, setEstoque] = useState<MovimentacaoEstoque[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [lojaInfo, setLojaInfo] = useState<LojaInfo>(storageService.getLojaInfo());
  const [calcConfigs, setCalcConfigs] = useState<Calc3DConfig>(storageService.getCalcConfigs());
  const [materiais, setMateriais] = useState<Material3D[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    initializeDefaultSeedIfNeeded();
    setClientes(storageService.getClientes());
    setProdutos(storageService.getProdutos());
    setEstoque(storageService.getEstoque());
    setPedidos(storageService.getPedidos());
    setLojaInfo(storageService.getLojaInfo());
    setCalcConfigs(storageService.getCalcConfigs());
    setMateriais(storageService.getMateriais());
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Clientes
  const addCliente = useCallback(
    (data: Omit<Cliente, 'id' | 'criadoEm'>): Cliente => {
      const novo: Cliente = {
        ...data,
        id: generateId('cli'),
        criadoEm: new Date().toISOString(),
      };
      setClientes((prev) => {
        const next = [novo, ...prev];
        storageService.saveClientes(next);
        return next;
      });
      notify('Cliente cadastrado com sucesso.');
      return novo;
    },
    [notify]
  );

  const updateCliente = useCallback(
    (id: string, data: Omit<Cliente, 'id' | 'criadoEm'>) => {
      setClientes((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, ...data } : c));
        storageService.saveClientes(next);
        return next;
      });
      notify('Dados do cliente atualizados.');
    },
    [notify]
  );

  const deleteCliente = useCallback(
    (id: string) => {
      setClientes((prev) => {
        const next = prev.filter((c) => c.id !== id);
        storageService.saveClientes(next);
        return next;
      });
      notify('Cliente removido.', 'info');
    },
    [notify]
  );

  // Produtos
  const addProduto = useCallback(
    (data: Omit<Produto, 'id' | 'criadoEm'>): Produto => {
      const novo: Produto = {
        ...data,
        id: generateId('prod'),
        criadoEm: new Date().toISOString(),
      };
      setProdutos((prev) => {
        const next = [novo, ...prev];
        storageService.saveProdutos(next);
        return next;
      });
      notify('Produto adicionado ao catálogo.');
      return novo;
    },
    [notify]
  );

  const updateProduto = useCallback(
    (id: string, data: Omit<Produto, 'id' | 'criadoEm'>) => {
      setProdutos((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, ...data } : p));
        storageService.saveProdutos(next);
        return next;
      });
      notify('Produto atualizado.');
    },
    [notify]
  );

  const deleteProduto = useCallback(
    (id: string) => {
      setProdutos((prev) => {
        const next = prev.filter((p) => p.id !== id);
        storageService.saveProdutos(next);
        return next;
      });
      notify('Produto excluído do catálogo.', 'info');
    },
    [notify]
  );

  // Estoque
  const saldosPorProduto = useMemo(() => {
    const map: Record<string, number> = {};
    for (const prod of produtos) {
      map[prod.id] = 0;
    }
    for (const mov of estoque) {
      const current = map[mov.produtoId] ?? 0;
      map[mov.produtoId] =
        mov.tipo === 'entrada' ? current + mov.quantidade : current - mov.quantidade;
    }
    return map;
  }, [produtos, estoque]);

  const addMovimentacaoEstoque = useCallback(
    (data: Omit<MovimentacaoEstoque, 'id' | 'criadoEm'>) => {
      const nova: MovimentacaoEstoque = {
        ...data,
        id: generateId('est'),
        criadoEm: new Date().toISOString(),
      };
      setEstoque((prev) => {
        const next = [nova, ...prev];
        storageService.saveEstoque(next);
        return next;
      });
      notify(
        data.tipo === 'entrada'
          ? `Entrada de ${data.quantidade} un. registrada.`
          : `Saída de ${data.quantidade} un. registrada.`
      );
    },
    [notify]
  );

  const deleteMovimentacaoEstoque = useCallback(
    (id: string) => {
      setEstoque((prev) => {
        const next = prev.filter((m) => m.id !== id);
        storageService.saveEstoque(next);
        return next;
      });
      notify('Movimentação removida.', 'info');
    },
    [notify]
  );

  // Pedidos
  const addPedido = useCallback(
    (
      data: Omit<Pedido, 'id' | 'numero' | 'dataCriacao'> & { dataCriacao?: string }
    ): Pedido => {
      let created!: Pedido;
      setPedidos((prev) => {
        const maxNum = prev.reduce((max, p) => {
          const parsed = parseInt(p.numero.replace(/\D/g, ''), 10);
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 1000);
        const numero = `PED-${maxNum + 1}`;
        created = {
          ...data,
          id: generateId('ped'),
          numero,
          dataCriacao: data.dataCriacao || new Date().toISOString(),
          dataConclusao:
            data.status === 'Concluído'
              ? data.dataConclusao || new Date().toISOString()
              : undefined,
        };
        const next = [created, ...prev];
        storageService.savePedidos(next);
        return next;
      });
      notify(`Pedido ${created?.numero || ''} criado como ${data.status}.`);
      return created;
    },
    [notify]
  );

  const updatePedidoStatus = useCallback(
    (id: string, status: StatusPedido) => {
      setPedidos((prev) => {
        const next = prev.map((p) => {
          if (p.id !== id) return p;
          const dataConclusao =
            status === 'Concluído'
              ? p.dataConclusao || new Date().toISOString()
              : p.dataConclusao;
          return { ...p, status, dataConclusao };
        });
        storageService.savePedidos(next);
        return next;
      });
      notify(`Status atualizado para "${status}".`);
    },
    [notify]
  );

  const deletePedido = useCallback(
    (id: string) => {
      setPedidos((prev) => {
        const next = prev.filter((p) => p.id !== id);
        storageService.savePedidos(next);
        return next;
      });
      notify('Pedido excluído.', 'info');
    },
    [notify]
  );

  // Loja Info
  const saveLojaInfo = useCallback(
    (info: LojaInfo) => {
      setLojaInfo(info);
      storageService.saveLojaInfo(info);
      notify('Dados da empresa salvos.');
    },
    [notify]
  );

  // Calc 3D
  const saveCalcConfigs = useCallback(
    (cfg: Calc3DConfig) => {
      setCalcConfigs(cfg);
      storageService.saveCalcConfigs(cfg);
      notify('Configurações da calculadora salvas.');
    },
    [notify]
  );

  const addMaterial = useCallback(
    (mat: Omit<Material3D, 'id'>): Material3D => {
      const novo: Material3D = { ...mat, id: generateId('mat') };
      setMateriais((prev) => {
        const next = [...prev, novo];
        storageService.saveMateriais(next);
        return next;
      });
      notify(`Material "${mat.nome}" salvo.`);
      return novo;
    },
    [notify]
  );

  const updateMaterial = useCallback(
    (id: string, mat: Omit<Material3D, 'id'>) => {
      setMateriais((prev) => {
        const next = prev.map((m) => (m.id === id ? { ...m, ...mat } : m));
        storageService.saveMateriais(next);
        return next;
      });
      notify('Material atualizado.');
    },
    [notify]
  );

  const deleteMaterial = useCallback(
    (id: string) => {
      setMateriais((prev) => {
        const next = prev.filter((m) => m.id !== id);
        storageService.saveMateriais(next);
        return next;
      });
      notify('Material removido.', 'info');
    },
    [notify]
  );

  const value: AppContextValue = {
    activeModule,
    setActiveModule,
    clientes,
    addCliente,
    updateCliente,
    deleteCliente,
    produtos,
    addProduto,
    updateProduto,
    deleteProduto,
    estoque,
    saldosPorProduto,
    addMovimentacaoEstoque,
    deleteMovimentacaoEstoque,
    pedidos,
    addPedido,
    updatePedidoStatus,
    deletePedido,
    lojaInfo,
    saveLojaInfo,
    calcConfigs,
    saveCalcConfigs,
    materiais,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    toasts,
    notify,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
