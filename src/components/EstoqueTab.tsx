import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Boxes, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TipoMovimentacao } from '../types';
import { formatDateBR, getTodayInputDate } from '../utils/formatters';

export function EstoqueTab() {
  const {
    produtos,
    estoque,
    saldosPorProduto,
    addMovimentacaoEstoque,
    deleteMovimentacaoEstoque,
    setActiveModule,
    notify,
  } = useApp();

  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState<number>(1);
  const [tipo, setTipo] = useState<TipoMovimentacao>('entrada');
  const [data, setData] = useState<string>(getTodayInputDate());
  const [observacao, setObservacao] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'todos' | TipoMovimentacao>('todos');

  useEffect(() => {
    if (produtos.length > 0 && !produtoId) {
      setProdutoId(produtos[0].id);
    }
  }, [produtos, produtoId]);

  const historicoFiltrado = useMemo(() => {
    const ordered = [...estoque].sort(
      (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    );
    if (filtroTipo === 'todos') return ordered;
    return ordered.filter((m) => m.tipo === filtroTipo);
  }, [estoque, filtroTipo]);

  const handleRegistrar = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = produtos.find((p) => p.id === produtoId);
    if (!prod) {
      notify('Selecione um produto cadastrado para movimentar o estoque.', 'error');
      return;
    }
    if (quantidade <= 0) {
      notify('A quantidade deve ser maior que zero.', 'error');
      return;
    }
    addMovimentacaoEstoque({
      produtoId: prod.id,
      produtoNome: prod.nome,
      quantidade: Math.round(quantidade),
      tipo,
      data: data || getTodayInputDate(),
      observacao: observacao.trim(),
    });
    setQuantidade(1);
    setObservacao('');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Controle de Estoque
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Registre entradas e saídas. O saldo atual de cada produto é calculado automaticamente.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Registration Form */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Registrar Movimentação</h2>

          {produtos.length === 0 ? (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <p>Cadastre ao menos um produto antes de movimentar o estoque.</p>
              <button
                type="button"
                onClick={() => setActiveModule('produtos')}
                className="mt-3 min-h-[44px] rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Ir para Produtos
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegistrar} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">Produto *</label>
                <select
                  value={produtoId}
                  onChange={(e) => setProdutoId(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                >
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} (Saldo: {saldosPorProduto[p.id] ?? 0} un.)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Tipo *</label>
                  <div className="mt-1.5 grid min-h-[44px] grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setTipo('entrada')}
                      className={`rounded-lg py-2 text-xs font-medium transition-colors ${
                        tipo === 'entrada'
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Entrada
                    </button>
                    <button
                      type="button"
                      onClick={() => setTipo('saida')}
                      className={`rounded-lg py-2 text-xs font-medium transition-colors ${
                        tipo === 'saida'
                          ? 'bg-white text-red-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Saída
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Quantidade *</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    required
                    value={quantidade}
                    onChange={(e) => setQuantidade(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Data *</label>
                <input
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Observação</label>
                <input
                  type="text"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Observação"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                Registrar {tipo === 'entrada' ? 'Entrada' : 'Saída'}
              </button>
            </form>
          )}
        </section>

        {/* Current Balances by Product */}
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Saldo Atual por Produto</h2>
              <p className="text-xs text-slate-500">Soma das entradas menos saídas</p>
            </div>
            <Boxes className="h-4 w-4 text-slate-400" />
          </div>

          {produtos.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              Nenhum produto cadastrado.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {produtos.map((prod) => {
                const saldo = saldosPorProduto[prod.id] ?? 0;
                const statusLabel =
                  saldo <= 0 ? 'Sem estoque' : saldo <= 5 ? 'Estoque baixo' : 'Disponível';
                const statusClass =
                  saldo <= 0
                    ? 'text-red-700'
                    : saldo <= 5
                      ? 'text-amber-700'
                      : 'text-emerald-700';

                return (
                  <div key={prod.id} className="flex items-center justify-between px-4 py-3.5 sm:px-5">
                    <div className="min-w-0 pr-4">
                      <p className="truncate text-sm font-medium text-slate-900">{prod.nome}</p>
                      <p className={`text-xs font-medium ${statusClass}`}>{statusLabel}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-tabular text-lg font-bold text-slate-900">
                        {saldo}
                      </span>
                      <span className="ml-1 text-xs text-slate-500">un.</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Movement History */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Histórico de Movimentações</h2>
            <p className="text-xs text-slate-500">Últimas entradas e saídas registradas</p>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex">
            {(['todos', 'entrada', 'saida'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFiltroTipo(t)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  filtroTipo === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'todos' ? 'Todas' : t === 'entrada' ? 'Entradas' : 'Saídas'}
              </button>
            ))}
          </div>
        </div>

        {historicoFiltrado.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            Nenhuma movimentação registrada ainda.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {historicoFiltrado.map((mov) => (
                <div key={mov.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      {mov.tipo === 'entrada' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                          Entrada
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          Saída
                        </span>
                      )}
                      <span className="font-mono-tabular text-[11px] text-slate-400">
                        {formatDateBR(mov.data)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{mov.produtoNome}</p>
                    {mov.observacao && (
                      <p className="text-xs text-slate-500">{mov.observacao}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-tabular text-sm font-bold text-slate-900">
                      {mov.tipo === 'entrada' ? `+${mov.quantidade}` : `-${mov.quantidade}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteMovimentacaoEstoque(mov.id)}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Excluir movimentação"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3">Data</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Produto</th>
                    <th className="px-5 py-3 text-right">Qtd.</th>
                    <th className="px-5 py-3">Observação</th>
                    <th className="px-5 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historicoFiltrado.map((mov) => (
                    <tr key={mov.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono-tabular text-xs text-slate-600">
                        {formatDateBR(mov.data)}
                      </td>
                      <td className="px-5 py-3">
                        {mov.tipo === 'entrada' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                            Entrada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                            <ArrowUpRight className="h-3.5 w-3.5" />
                            Saída
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">{mov.produtoNome}</td>
                      <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-slate-900">
                        {mov.tipo === 'entrada' ? `+${mov.quantidade}` : `-${mov.quantidade}`}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">{mov.observacao || '—'}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteMovimentacaoEstoque(mov.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Excluir movimentação"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
