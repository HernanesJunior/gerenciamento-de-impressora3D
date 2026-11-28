import React, { useMemo, useState } from 'react';
import { Pencil, Phone, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Cliente } from '../types';
import { formatDateBR } from '../utils/formatters';

export function ClientesTab() {
  const { clientes, addCliente, updateCliente, deleteCliente, notify } = useApp();

  const [busca, setBusca] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [endereco, setEndereco] = useState('');

  const filteredClientes = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.telefone.toLowerCase().includes(q) ||
        c.endereco.toLowerCase().includes(q)
    );
  }, [clientes, busca]);

  const resetForm = () => {
    setNome('');
    setTelefone('');
    setEmail('');
    setEndereco('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (cli: Cliente) => {
    setEditingId(cli.id);
    setNome(cli.nome);
    setTelefone(cli.telefone);
    setEmail(cli.email);
    setEndereco(cli.endereco);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      notify('O nome do cliente é obrigatório.', 'error');
      return;
    }
    const payload = {
      nome: nome.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      endereco: endereco.trim(),
    };
    if (editingId) {
      updateCliente(editingId, payload);
    } else {
      addCliente(payload);
    }
    resetForm();
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Cadastro de Clientes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Gerencie contatos e endereços usados em orçamentos, pedidos e recibos.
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
          Novo Cliente
        </button>
      </div>

      {/* Form Panel */}
      {showForm && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}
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

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Nome Completo / Razão Social *
              </label>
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
              <label className="block text-xs font-medium text-slate-700">
                Telefone / WhatsApp
              </label>
              <input
                type="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="+55 (00) 00000-0000"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contato@cliente.com.br"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Endereço</label>
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Rua, número, bairro - Cidade/UF"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end sm:col-span-2">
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
                {editingId ? 'Salvar' : 'Salvar Cliente'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & List */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, telefone, e-mail..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <span className="font-mono-tabular text-xs text-slate-500">
            {filteredClientes.length} {filteredClientes.length === 1 ? 'cliente' : 'clientes'}
          </span>
        </div>

        {filteredClientes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Users className="h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              {busca ? 'Nenhum cliente encontrado para a busca.' : 'Nenhum cliente cadastrado ainda.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cadastre clientes para agilizar a emissão de orçamentos e pedidos.
            </p>
            {!showForm && !busca && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-4 min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
              >
                Cadastrar Primeiro Cliente
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredClientes.map((cli) => (
                <div key={cli.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{cli.nome}</p>
                      <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                        Cadastro: {formatDateBR(cli.criadoEm)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    {cli.telefone && (
                      <p className="flex items-center gap-1.5 font-mono-tabular">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <a href={`tel:${cli.telefone}`} className="text-sky-700 underline-offset-2 hover:underline">
                          {cli.telefone}
                        </a>
                      </p>
                    )}
                    {cli.email && <p className="truncate">{cli.email}</p>}
                    {cli.endereco && <p className="text-slate-500">{cli.endereco}</p>}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {confirmDeleteId === cli.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteCliente(cli.id);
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
                          onClick={() => handleEdit(cli)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 active:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(cli.id)}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-red-600 active:bg-red-50"
                          aria-label={`Excluir ${cli.nome}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3">Nome</th>
                    <th className="px-5 py-3">Telefone</th>
                    <th className="px-5 py-3">E-mail</th>
                    <th className="px-5 py-3">Endereço</th>
                    <th className="px-5 py-3">Cadastro</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClientes.map((cli) => (
                    <tr key={cli.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-medium text-slate-900">{cli.nome}</td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {cli.telefone || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{cli.email || '—'}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                        {cli.endereco || '—'}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-500">
                        {formatDateBR(cli.criadoEm)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {confirmDeleteId === cli.id ? (
                          <span className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                deleteCliente(cli.id);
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
                              onClick={() => handleEdit(cli)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              aria-label={`Editar ${cli.nome}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(cli.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              aria-label={`Excluir ${cli.nome}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </span>
                        )}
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
