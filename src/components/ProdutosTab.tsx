import React, { useMemo, useState } from 'react';
import { Package, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Produto } from '../types';
import { formatCurrency } from '../utils/formatters';

export function ProdutosTab() {
  const { produtos, saldosPorProduto, addProduto, updateProduto, deleteProduto, notify } =
    useApp();

  const [busca, setBusca] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState<number>(0);
  const [descricao, setDescricao] = useState('');

  const filteredProdutos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return produtos;
    return produtos.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) || p.descricao.toLowerCase().includes(q)
    );
  }, [produtos, busca]);

  const resetForm = () => {
    setNome('');
    setPreco(0);
    setDescricao('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (prod: Produto) => {
    setEditingId(prod.id);
    setNome(prod.nome);
    setPreco(prod.preco);
    setDescricao(prod.descricao);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || preco < 0) {
      notify('Informe o nome e um preço válido para o produto.', 'error');
      return;
    }
    const payload = {
      nome: nome.trim(),
      preco: Number(preco) || 0,
      descricao: descricao.trim(),
    };
    if (editingId) {
      updateProduto(editingId, payload);
    } else {
      addProduto(payload);
    }
    resetForm();
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Catálogo de Produtos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Peças e serviços padronizados usados na montagem de orçamentos e controle de estoque.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </button>
      </div>

      {showForm && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Editar Produto' : 'Cadastrar Produto'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Fechar formulário"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Nome do Produto *</label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Preço Unitário (R$) *</label>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="0.5"
                required
                value={preco}
                onChange={(e) => setPreco(Number(e.target.value) || 0)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700">Descrição / Especificações</label>
              <textarea
                rows={2}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Material, preenchimento, dimensões, acabamento..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end sm:col-span-3">
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                {editingId ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar produto por nome ou descrição..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <span className="font-mono-tabular text-xs text-slate-500">
            {filteredProdutos.length} {filteredProdutos.length === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        {filteredProdutos.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Package className="h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              {busca ? 'Nenhum produto encontrado.' : 'Nenhum produto no catálogo.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adicione produtos para utilizá-los rapidamente em orçamentos e controle de estoque.
            </p>
            {!showForm && !busca && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-4 min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
              >
                Cadastrar Primeiro Produto
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredProdutos.map((prod) => {
                const saldo = saldosPorProduto[prod.id] ?? 0;
                return (
                  <div key={prod.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{prod.nome}</p>
                        <p
                          className={`mt-0.5 font-mono-tabular text-xs font-medium ${
                            saldo <= 0
                              ? 'text-red-600'
                              : saldo <= 5
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          Estoque: {saldo} un.
                        </p>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-slate-900 shrink-0">
                        {formatCurrency(prod.preco)}
                      </span>
                    </div>

                    {prod.descricao && (
                      <p className="text-xs leading-relaxed text-slate-600">{prod.descricao}</p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {confirmDeleteId === prod.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduto(prod.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] rounded-lg border border-slate-200 px-3 text-xs text-slate-600"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(prod)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 active:bg-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(prod.id)}
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-red-600 active:bg-red-50"
                            aria-label={`Excluir ${prod.nome}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3">Produto</th>
                    <th className="px-5 py-3">Descrição</th>
                    <th className="px-5 py-3 text-right">Saldo Estoque</th>
                    <th className="px-5 py-3 text-right">Preço</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProdutos.map((prod) => {
                    const saldo = saldosPorProduto[prod.id] ?? 0;
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-medium text-slate-900">{prod.nome}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 max-w-md">
                          {prod.descricao || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono-tabular text-xs">
                          <span
                            className={
                              saldo <= 0
                                ? 'font-semibold text-red-600'
                                : saldo <= 5
                                  ? 'font-semibold text-amber-700'
                                  : 'font-medium text-emerald-700'
                            }
                          >
                            {saldo} un.
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-900">
                          {formatCurrency(prod.preco)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          {confirmDeleteId === prod.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduto(prod.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="text-xs font-semibold text-red-600 hover:text-red-700"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-slate-500 hover:text-slate-700"
                              >
                                Cancelar
                              </button>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEdit(prod)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                aria-label={`Editar ${prod.nome}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(prod.id)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                aria-label={`Excluir ${prod.nome}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
