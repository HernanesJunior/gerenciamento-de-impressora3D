import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ClipboardPlus,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calcularCustoImpressao3D,
  calcularDepreciacaoHora,
  DEFAULT_CALC_CONFIG,
} from '../services/calculatorEngine';
import { Calc3DConfig, Material3D } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatters';

export function CalculadoraTab() {
  const {
    calcConfigs,
    saveCalcConfigs,
    materiais,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    clientes,
    addPedido,
    setActiveModule,
    notify,
  } = useApp();

  // Peça inputs
  const [nomePeca, setNomePeca] = useState('');
  const [pesoGramas, setPesoGramas] = useState<number>(0);
  const [materialId, setMaterialId] = useState<string>('');
  const [precoFilamentoKg, setPrecoFilamentoKg] = useState<number>(0);
  const [horas, setHoras] = useState<number>(0);
  const [minutos, setMinutos] = useState<number>(0);
  const [quantidadePecas, setQuantidadePecas] = useState<number>(1);

  // Machine & financial parameters (initialized from calcConfigs)
  const [configDraft, setConfigDraft] = useState<Calc3DConfig>(calcConfigs);
  const [margemLucro, setMargemLucro] = useState<number>(calcConfigs.margemLucroPadrao);

  // Convert to order modal/drawer state
  const [clienteSelecionadoId, setClienteSelecionadoId] = useState<string>('');
  const [clienteAvulso, setClienteAvulso] = useState<string>('');

  // Materials management modal
  const [showMateriaisModal, setShowMateriaisModal] = useState(false);
  const [novoMatNome, setNovoMatNome] = useState('');
  const [novoMatPreco, setNovoMatPreco] = useState<number>(0);
  const [novoMatCategoria, setNovoMatCategoria] = useState('');
  const [editingMatId, setEditingMatId] = useState<string | null>(null);

  useEffect(() => {
    setConfigDraft(calcConfigs);
    setMargemLucro(calcConfigs.margemLucroPadrao);
  }, [calcConfigs]);

  useEffect(() => {
    if (materiais.length > 0 && !materialId) {
      setMaterialId(materiais[0].id);
      setPrecoFilamentoKg(materiais[0].precoKg);
    }
  }, [materiais, materialId]);

  const materialAtual = useMemo(
    () => materiais.find((m) => m.id === materialId) || materiais[0],
    [materiais, materialId]
  );

  const depreciacaoHora = useMemo(
    () => calcularDepreciacaoHora(configDraft),
    [configDraft]
  );

  const resultado = useMemo(
    () =>
      calcularCustoImpressao3D({
        nomePeca,
        pesoGramas,
        materialId,
        materialNome: materialAtual?.nome || 'Filamento Personalizado',
        precoFilamentoKg,
        horas,
        minutos,
        depreciacaoHora,
        potenciaWatts: configDraft.potenciaWatts,
        tarifaKwh: configDraft.tarifaKwh,
        consumoComponentesHora: configDraft.consumoComponentesHora,
        percentualManutencao: configDraft.percentualManutencao,
        percentualFalhas: configDraft.percentualFalhas,
        percentualAcabamento: configDraft.percentualAcabamento,
        taxaFixa: configDraft.taxaFixa,
        margemLucro,
      }),
    [
      nomePeca,
      pesoGramas,
      materialId,
      materialAtual,
      precoFilamentoKg,
      horas,
      minutos,
      depreciacaoHora,
      configDraft,
      margemLucro,
    ]
  );

  const handleSelectMaterial = (id: string) => {
    setMaterialId(id);
    const found = materiais.find((m) => m.id === id);
    if (found) {
      setPrecoFilamentoKg(found.precoKg);
    }
  };

  const handleSaveConfigs = () => {
    saveCalcConfigs({
      ...configDraft,
      margemLucroPadrao: margemLucro,
    });
  };

  const handleResetConfigs = () => {
    setConfigDraft(DEFAULT_CALC_CONFIG);
    setMargemLucro(DEFAULT_CALC_CONFIG.margemLucroPadrao);
    notify('Parâmetros restaurados para os valores padrão (clique em Salvar para persistir).', 'info');
  };

  const handleConverterEmPedido = () => {
    if (!nomePeca.trim()) {
      notify('Informe o nome da peça antes de converter em pedido.', 'error');
      return;
    }
    const cli = clientes.find((c) => c.id === clienteSelecionadoId);
    const qty = Math.max(1, Math.round(quantidadePecas));
    const unitPrice = Number(resultado.precoSugerido.toFixed(2));
    const total = Number((unitPrice * qty).toFixed(2));

    addPedido({
      clienteId: cli?.id,
      clienteNome: cli ? cli.nome : clienteAvulso.trim() || 'Cliente Balcão',
      clienteTelefone: cli?.telefone,
      clienteEmail: cli?.email,
      clienteEndereco: cli?.endereco,
      itens: [
        {
          id: `calc-item-${Date.now()}`,
          nome: `${nomePeca.trim()} (${materialAtual?.nome || '3D'} · ${pesoGramas}g)`,
          quantidade: qty,
          precoUnitario: unitPrice,
          subtotal: total,
        },
      ],
      total,
      status: 'Pendente',
      origem: 'calculadora',
      descricao: `Gerado pela Calculadora 3D · Tempo est.: ${horas}h${String(minutos).padStart(2, '0')}m · Custo unit.: ${formatCurrency(resultado.custoTotal)}`,
      detalhesCalculo: {
        materialNome: materialAtual?.nome || 'Personalizado',
        pesoGramas,
        tempoHoras: resultado.tempoTotalHoras,
        custoTotal: resultado.custoTotal,
        margemLucro,
      },
    });
    setActiveModule('pedidos');
  };

  const handleSaveMaterialForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoMatNome.trim() || novoMatPreco <= 0) {
      notify('Preencha o nome e um preço por kg válido.', 'error');
      return;
    }
    if (editingMatId) {
      updateMaterial(editingMatId, {
        nome: novoMatNome.trim(),
        precoKg: novoMatPreco,
        categoria: novoMatCategoria.trim() || 'Filamento',
      });
      if (materialId === editingMatId) {
        setPrecoFilamentoKg(novoMatPreco);
      }
      setEditingMatId(null);
    } else {
      const created = addMaterial({
        nome: novoMatNome.trim(),
        precoKg: novoMatPreco,
        categoria: novoMatCategoria.trim() || 'Filamento',
      });
      setMaterialId(created.id);
      setPrecoFilamentoKg(created.precoKg);
    }
    setNovoMatNome('');
    setNovoMatPreco(0);
    setNovoMatCategoria('');
  };

  const startEditMaterial = (mat: Material3D) => {
    setEditingMatId(mat.id);
    setNovoMatNome(mat.nome);
    setNovoMatPreco(mat.precoKg);
    setNovoMatCategoria(mat.categoria || 'Filamento');
  };

  const costRows = [
    { label: 'Custo do material (filamento)', value: resultado.custoMaterial, color: 'bg-sky-400' },
    { label: 'Energia elétrica', value: resultado.custoEnergia, color: 'bg-lime-400' },
    {
      label: `Depreciação da máquina (${formatCurrency(depreciacaoHora)}/h)`,
      value: resultado.custoDepreciacao,
      color: 'bg-cyan-400',
    },
    { label: 'Consumo dos componentes', value: resultado.custoComponentes, color: 'bg-slate-400' },
    {
      label: `Manutenção (${configDraft.percentualManutencao}%)`,
      value: resultado.custoManutencao,
      color: 'bg-indigo-400',
    },
    {
      label: `Perdas por falhas (${configDraft.percentualFalhas}%)`,
      value: resultado.custoFalhas,
      color: 'bg-rose-400',
    },
    {
      label: `Acabamento (${configDraft.percentualAcabamento}%)`,
      value: resultado.custoAcabamento,
      color: 'bg-emerald-400',
    },
    { label: 'Taxa fixa operacional', value: resultado.taxaFixa, color: 'bg-slate-500' },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Calculadora de Impressão 3D
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cálculo completo de custo produtivo, depreciação, perdas e preço sugerido de venda.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => setShowMateriaisModal(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:rounded-lg sm:px-3.5 sm:text-sm whitespace-nowrap shrink-0"
          >
            <Layers className="h-4 w-4 text-slate-500" />
            <span>Materiais ({materiais.length})</span>
          </button>
          <button
            type="button"
            onClick={handleResetConfigs}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:rounded-lg sm:px-3.5 sm:text-sm whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            <span>Padrão</span>
          </button>
          <button
            type="button"
            onClick={handleSaveConfigs}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-2 text-xs font-medium text-white hover:bg-slate-800 sm:rounded-lg sm:px-4 sm:text-sm whitespace-nowrap shrink-0"
          >
            <Save className="h-4 w-4" />
            <span>Salvar</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Live Summary */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0B1120] px-4 py-3.5 text-white shadow-sm lg:hidden">
        <div>
          <p className="text-[11px] font-medium text-slate-400">Preço Sugerido (1 un.)</p>
          <p className="mt-0.5 font-mono-tabular text-2xl font-bold tracking-tight text-lime-400">
            {formatCurrency(resultado.precoSugerido)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-400">Custo Total</p>
          <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-white">
            {formatCurrency(resultado.custoTotal)}
          </p>
          <p className="font-mono-tabular text-[11px] font-medium text-sky-400">
            +{formatCurrency(resultado.lucroEstimado)} lucro
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left Inputs Column */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-7">
          {/* Dados da Peça */}
          <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">1. Dados da Peça &amp; Filamento</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">Nome / Descrição da Peça</label>
                <input
                  type="text"
                  value={nomePeca}
                  onChange={(e) => setNomePeca(e.target.value)}
                  placeholder="Nome"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Material Salvo</label>
                <select
                  value={materialId}
                  onChange={(e) => handleSelectMaterial(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                >
                  <option value="">
                    {materiais.length === 0
                      ? 'Nenhum material salvo (cadastre ou digite o preço)'
                      : 'Selecione um material'}
                  </option>
                  {materiais.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome} ({formatCurrency(m.precoKg)}/kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Preço do Filamento (R$/kg)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.5"
                  value={precoFilamentoKg}
                  onChange={(e) => setPrecoFilamentoKg(Number(e.target.value) || 0)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Peso da Peça (gramas)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.1"
                  value={pesoGramas}
                  onChange={(e) => setPesoGramas(Number(e.target.value) || 0)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Tempo de Impressão</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={horas}
                      onChange={(e) => setHoras(Math.max(0, Number(e.target.value) || 0))}
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 text-xs text-slate-400">
                      h
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={59}
                      value={minutos}
                      onChange={(e) =>
                        setMinutos(Math.min(59, Math.max(0, Number(e.target.value) || 0)))
                      }
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-10 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 text-xs text-slate-400">
                      min
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Máquina & Energia */}
          <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                2. Máquina, Energia &amp; Componentes
              </h2>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={configDraft.usarDepreciacaoAutomatica}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({
                      ...prev,
                      usarDepreciacaoAutomatica: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                Calcular depreciação por vida útil
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4">
              {configDraft.usarDepreciacaoAutomatica ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Valor Impressora (R$)
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="50"
                      value={configDraft.valorImpressora}
                      onChange={(e) =>
                        setConfigDraft((p) => ({
                          ...p,
                          valorImpressora: Number(e.target.value) || 0,
                        }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Vida Útil (h)
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step="100"
                      value={configDraft.vidaUtilHoras}
                      onChange={(e) =>
                        setConfigDraft((p) => ({
                          ...p,
                          vidaUtilHoras: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    Depreciação Manual (R$/hora)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.1"
                    value={configDraft.depreciacaoPorHoraManual}
                    onChange={(e) =>
                      setConfigDraft((p) => ({
                        ...p,
                        depreciacaoPorHoraManual: Number(e.target.value) || 0,
                      }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Componentes (R$/h)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.05"
                  value={configDraft.consumoComponentesHora}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      consumoComponentesHora: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Potência (Watts)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step="10"
                  value={configDraft.potenciaWatts}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      potenciaWatts: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Energia (R$/kWh)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={configDraft.tarifaKwh}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      tarifaKwh: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex min-h-[44px] flex-col justify-center rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-[11px] text-slate-500">Depreciação aplicada</span>
                <span className="font-mono-tabular text-sm font-semibold text-slate-800">
                  {formatCurrency(depreciacaoHora)} / hora
                </span>
              </div>
            </div>
          </section>

          {/* Margens e Taxas */}
          <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-6">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">
                3. Percentuais Operacionais, Taxa Fixa &amp; Lucro
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-5 sm:gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">Manutenção (%)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  value={configDraft.percentualManutencao}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      percentualManutencao: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Falhas (%)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  value={configDraft.percentualFalhas}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      percentualFalhas: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Acabamento (%)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  value={configDraft.percentualAcabamento}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      percentualAcabamento: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Taxa Fixa (R$)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  value={configDraft.taxaFixa}
                  onChange={(e) =>
                    setConfigDraft((p) => ({
                      ...p,
                      taxaFixa: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-sky-700">Lucro (%)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="5"
                  value={margemLucro}
                  onChange={(e) => setMargemLucro(Number(e.target.value) || 0)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-sky-300 bg-sky-50/50 px-3 py-2 font-mono-tabular text-base font-semibold text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Live Breakdown & Conversion Column */}
        <div className="lg:col-span-5">
          <div className="space-y-5 lg:sticky lg:top-24">
            <section className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5 text-white shadow-md sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-400">Preço Sugerido (1 unidade)</p>
                  <p className="mt-1 font-mono-tabular text-3xl font-bold tracking-tight text-lime-400">
                    {formatCurrency(resultado.precoSugerido)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Lucro Líquido Est.</p>
                  <p className="mt-1 font-mono-tabular text-base font-semibold text-sky-400">
                    +{formatCurrency(resultado.lucroEstimado)}
                  </p>
                </div>
              </div>

              {/* Cost Proportion Bar */}
              {resultado.custoTotal > 0 && (
                <div className="mt-4">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    {costRows.map((row) => {
                      const pct = (row.value / resultado.custoTotal) * 100;
                      if (pct <= 0) return null;
                      return (
                        <div
                          key={row.label}
                          style={{ width: `${pct}%` }}
                          className={row.color}
                          title={`${row.label}: ${formatCurrency(row.value)}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Line-by-line breakdown */}
              <div className="mt-5 space-y-2.5 text-sm">
                {costRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-slate-300">
                    <span className="flex items-center gap-2 text-xs">
                      <span className={`h-2 w-2 rounded-full ${row.color}`} />
                      {row.label}
                    </span>
                    <span className="font-mono-tabular text-xs font-medium text-white">
                      {formatCurrency(row.value)}
                    </span>
                  </div>
                ))}

                <div className="flex items-center justify-between border-t border-slate-800 pt-3 font-semibold text-white">
                  <span>Custo Total de Produção</span>
                  <span className="font-mono-tabular">{formatCurrency(resultado.custoTotal)}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Custo por grama · Tempo total</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(resultado.custoPorGrama)}/g · {formatNumber(resultado.tempoTotalHoras, 2)}h
                  </span>
                </div>
              </div>
            </section>

            {/* Convert directly to Pending Order */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Converter Cálculo em Pedido Pendente
              </h3>
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Cliente (opcional)
                    </label>
                    <select
                      value={clienteSelecionadoId}
                      onChange={(e) => setClienteSelecionadoId(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                    >
                      <option value="">Informar nome manual</option>
                      {clientes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Qtd. Peças</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={quantidadePecas}
                      onChange={(e) => setQuantidadePecas(Math.max(1, Number(e.target.value) || 1))}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                {!clienteSelecionadoId && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Nome do Cliente / Identificação
                    </label>
                    <input
                      type="text"
                      value={clienteAvulso}
                      onChange={(e) => setClienteAvulso(e.target.value)}
                      placeholder="Nome"
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-sky-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
                  <span className="text-slate-600">
                    Total do pedido ({quantidadePecas}x {formatCurrency(resultado.precoSugerido)})
                  </span>
                  <span className="font-mono-tabular text-sm font-bold text-slate-900">
                    {formatCurrency(resultado.precoSugerido * Math.max(1, quantidadePecas))}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleConverterEmPedido}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 sm:rounded-lg"
                >
                  <ClipboardPlus className="h-4 w-4" />
                  Gerar Pedido Pendente
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Saved Materials Modal */}
      {showMateriaisModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Materiais e Filamentos Salvos</h2>
                <p className="text-xs text-slate-500">
                  Adicione PLA, PETG, ABS, TPU ou variantes especiais com seus preços por kg.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMateriaisModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterialForm} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-slate-700">Nome do Material</label>
                <input
                  type="text"
                  required
                  value={novoMatNome}
                  onChange={(e) => setNovoMatNome(e.target.value)}
                  placeholder="Nome"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-700">Preço (R$/kg)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="0.5"
                  required
                  value={novoMatPreco}
                  onChange={(e) => setNovoMatPreco(Number(e.target.value) || 0)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-tabular text-base focus:border-sky-500 focus:outline-none sm:text-sm"
                />
              </div>
              <div className="sm:col-span-4 flex items-end gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
                >
                  {editingMatId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {editingMatId ? 'Atualizar' : 'Adicionar'}
                </button>
                {editingMatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMatId(null);
                      setNovoMatNome('');
                    }}
                    className="min-h-[44px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {materiais.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-slate-500">
                  Nenhum material cadastrado ainda. Adicione seus filamentos acima.
                </div>
              ) : (
                materiais.map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{mat.nome}</p>
                      <p className="text-xs text-slate-500">{mat.categoria || 'Filamento'}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                      <span className="font-mono-tabular text-xs font-semibold text-slate-900 sm:text-sm">
                        {formatCurrency(mat.precoKg)}/kg
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditMaterial(mat)}
                        className="min-h-[36px] rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-sky-600"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteMaterial(mat.id);
                          if (materialId === mat.id) setMaterialId('');
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remover ${mat.nome}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
