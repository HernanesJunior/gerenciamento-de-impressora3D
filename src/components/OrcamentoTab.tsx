import { useMemo, useState } from 'react';
import {
  ClipboardPlus,
  Download,
  Eye,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { gerarOrcamentoPDF } from '../services/pdfService';
import { ItemPedido, OrcamentoDraft } from '../types';
import { formatCurrency, formatDateBR, generateId } from '../utils/formatters';

export function OrcamentoTab() {
  const { clientes, produtos, lojaInfo, addPedido, setActiveModule, notify } = useApp();

  const [clienteId, setClienteId] = useState<string>(clientes[0]?.id || '');
  const [clienteNomeManual, setClienteNomeManual] = useState('');
  const [clienteTelefone, setClienteTelefone] = useState(clientes[0]?.telefone || '');
  const [clienteEmail, setClienteEmail] = useState(clientes[0]?.email || '');
  const [clienteEndereco, setClienteEndereco] = useState(clientes[0]?.endereco || '');

  const [itens, setItens] = useState<ItemPedido[]>(() => {
    if (produtos.length > 0) {
      const p = produtos[0];
      return [
        {
          id: generateId('item'),
          produtoId: p.id,
          nome: p.nome,
          quantidade: 1,
          precoUnitario: p.preco,
          subtotal: p.preco,
        },
      ];
    }
    return [];
  });

  const [produtoParaAdicionar, setProdutoParaAdicionar] = useState<string>(produtos[0]?.id || '');
  const [itemAvulsoNome, setItemAvulsoNome] = useState('');
  const [itemAvulsoPreco, setItemAvulsoPreco] = useState<number>(0);

  const [cidade, setCidade] = useState('');
  const [garantia, setGarantia] = useState('');
  const [condicoesPagamento, setCondicoesPagamento] = useState('');
  const [chavePix, setChavePix] = useState(lojaInfo.email || lojaInfo.documento || '');
  const [descricao, setDescricao] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [showPreview, setShowPreview] = useState(false);

  const handleClienteChange = (id: string) => {
    setClienteId(id);
    const found = clientes.find((c) => c.id === id);
    if (found) {
      setClienteTelefone(found.telefone);
      setClienteEmail(found.email);
      setClienteEndereco(found.endereco);
    } else {
      setClienteTelefone('');
      setClienteEmail('');
      setClienteEndereco('');
    }
  };

  const handleAddCatalogProduct = () => {
    const prod = produtos.find((p) => p.id === produtoParaAdicionar);
    if (!prod) {
      notify('Selecione um produto do catálogo.', 'error');
      return;
    }
    setItens((prev) => [
      ...prev,
      {
        id: generateId('item'),
        produtoId: prod.id,
        nome: prod.nome,
        quantidade: 1,
        precoUnitario: prod.preco,
        subtotal: prod.preco,
      },
    ]);
  };

  const handleAddCustomItem = () => {
    if (!itemAvulsoNome.trim()) {
      notify('Informe o nome do item personalizado.', 'error');
      return;
    }
    const price = Math.max(0, Number(itemAvulsoPreco) || 0);
    setItens((prev) => [
      ...prev,
      {
        id: generateId('item'),
        nome: itemAvulsoNome.trim(),
        quantidade: 1,
        precoUnitario: price,
        subtotal: price,
      },
    ]);
    setItemAvulsoNome('');
  };

  const updateItem = (
    id: string,
    patch: Partial<Pick<ItemPedido, 'nome' | 'quantidade' | 'precoUnitario'>>
  ) => {
    setItens((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const quantidade =
          patch.quantidade !== undefined ? Math.max(1, patch.quantidade) : item.quantidade;
        const precoUnitario =
          patch.precoUnitario !== undefined ? Math.max(0, patch.precoUnitario) : item.precoUnitario;
        const nome = patch.nome !== undefined ? patch.nome : item.nome;
        return {
          ...item,
          nome,
          quantidade,
          precoUnitario,
          subtotal: Number((quantidade * precoUnitario).toFixed(2)),
        };
      })
    );
  };

  const removeItem = (id: string) => {
    setItens((prev) => prev.filter((item) => item.id !== id));
  };

  const totalGeral = useMemo(
    () => itens.reduce((acc, item) => acc + item.subtotal, 0),
    [itens]
  );

  const selectedCliente = useMemo(
    () => clientes.find((c) => c.id === clienteId),
    [clientes, clienteId]
  );

  const buildDraft = (): OrcamentoDraft => ({
    clienteId,
    clienteNome: selectedCliente
      ? selectedCliente.nome
      : clienteNomeManual.trim() || 'Cliente não informado',
    clienteTelefone,
    clienteEmail,
    clienteEndereco,
    itens,
    cidade: cidade.trim(),
    garantia: garantia.trim(),
    condicoesPagamento: condicoesPagamento.trim(),
    chavePix: chavePix.trim(),
    descricao: descricao.trim(),
    observacoes: observacoes.trim(),
  });

  const validateQuote = (): boolean => {
    if (itens.length === 0) {
      notify('Adicione pelo menos um produto ao orçamento.', 'error');
      return false;
    }
    if (!selectedCliente && !clienteNomeManual.trim()) {
      notify('Selecione um cliente ou informe o nome do cliente.', 'error');
      return false;
    }
    return true;
  };

  const handleDownloadPDF = () => {
    if (!validateQuote()) return;
    gerarOrcamentoPDF(buildDraft(), lojaInfo);
    notify('PDF do orçamento gerado e baixado.');
  };

  const handleConverterEmPedido = () => {
    if (!validateQuote()) return;
    const draft = buildDraft();
    addPedido({
      clienteId: draft.clienteId || undefined,
      clienteNome: draft.clienteNome,
      clienteTelefone: draft.clienteTelefone,
      clienteEmail: draft.clienteEmail,
      clienteEndereco: draft.clienteEndereco,
      itens: draft.itens,
      total: totalGeral,
      status: 'Pendente',
      origem: 'orcamento',
      cidade: draft.cidade,
      garantia: draft.garantia,
      condicoesPagamento: draft.condicoesPagamento,
      chavePix: draft.chavePix,
      descricao: draft.descricao,
      observacoes: draft.observacoes,
    });
    setActiveModule('pedidos');
  };

  const draftPreview = buildDraft();

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Criação de Orçamentos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monte propostas comerciais completas, visualize a prévia, baixe em PDF ou converta em pedido.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => {
              if (validateQuote()) setShowPreview(true);
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            Prévia
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Baixar PDF
          </button>
          <button
            type="button"
            onClick={handleConverterEmPedido}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <ClipboardPlus className="h-4 w-4" />
            Converter em Pedido
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left: Client + Products */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-7">
          {/* Cliente */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">1. Cliente &amp; Localidade</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Selecionar Cliente</label>
                <select
                  value={clienteId}
                  onChange={(e) => handleClienteChange(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                >
                  <option value="">Informar cliente manualmente</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Cidade</label>
                <input
                  type="text"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Cidade - UF"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              {!clienteId && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">Nome do Cliente *</label>
                  <input
                    type="text"
                    value={clienteNomeManual}
                    onChange={(e) => setClienteNomeManual(e.target.value)}
                    placeholder="Nome"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700">Telefone</label>
                <input
                  type="tel"
                  value={clienteTelefone}
                  onChange={(e) => setClienteTelefone(e.target.value)}
                  placeholder="+55 (00) 00000-0000"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">E-mail</label>
                <input
                  type="email"
                  value={clienteEmail}
                  onChange={(e) => setClienteEmail(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Itens do Orçamento */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">2. Produtos e Serviços</h2>

            {/* Add from catalog */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <label className="block text-xs font-medium text-slate-700">Adicionar do Catálogo</label>
                <select
                  value={produtoParaAdicionar}
                  onChange={(e) => setProdutoParaAdicionar(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                >
                  {produtos.length === 0 && <option value="">Nenhum produto cadastrado</option>}
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} — {formatCurrency(p.preco)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4 flex items-end">
                <button
                  type="button"
                  onClick={handleAddCatalogProduct}
                  disabled={produtos.length === 0}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  Incluir Produto
                </button>
              </div>
            </div>

            {/* Add custom line */}
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={itemAvulsoNome}
                  onChange={(e) => setItemAvulsoNome(e.target.value)}
                  placeholder="Ou adicione um item avulso..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:col-span-7 sm:grid-cols-7">
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.5"
                    value={itemAvulsoPreco}
                    onChange={(e) => setItemAvulsoPreco(Number(e.target.value) || 0)}
                    placeholder="Preço R$"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-tabular text-base sm:text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <button
                    type="button"
                    onClick={handleAddCustomItem}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                    Item Avulso
                  </button>
                </div>
              </div>
            </div>

            {/* Items List: Mobile Cards + Desktop Table */}
            <div className="mt-5">
              {itens.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
                  Nenhum item adicionado ao orçamento ainda.
                </div>
              ) : (
                <>
                  {/* Mobile Stacked Item Cards */}
                  <div className="space-y-3 md:hidden">
                    {itens.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                      >
                        <div className="flex items-start gap-2">
                          <input
                            type="text"
                            value={item.nome}
                            onChange={(e) => updateItem(item.id, { nome: e.target.value })}
                            className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-base font-medium text-slate-900 focus:border-sky-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600"
                            aria-label="Remover item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-3 items-end gap-2">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500">Qtd.</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              min={1}
                              value={item.quantidade}
                              onChange={(e) =>
                                updateItem(item.id, { quantidade: Number(e.target.value) || 1 })
                              }
                              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-center font-mono-tabular text-base focus:border-sky-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500">Unit. (R$)</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              step="0.5"
                              value={item.precoUnitario}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  precoUnitario: Number(e.target.value) || 0,
                                })
                              }
                              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono-tabular text-base focus:border-sky-500 focus:outline-none"
                            />
                          </div>
                          <div className="text-right pb-1.5">
                            <span className="block text-[11px] text-slate-500">Subtotal</span>
                            <span className="font-mono-tabular text-sm font-bold text-slate-900">
                              {formatCurrency(item.subtotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="pb-2 pr-3">Item</th>
                          <th className="pb-2 px-2 w-20">Qtd.</th>
                          <th className="pb-2 px-2 w-28 text-right">Unitário</th>
                          <th className="pb-2 pl-2 w-28 text-right">Subtotal</th>
                          <th className="pb-2 w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {itens.map((item) => (
                          <tr key={item.id}>
                            <td className="py-2.5 pr-3">
                              <input
                                type="text"
                                value={item.nome}
                                onChange={(e) => updateItem(item.id, { nome: e.target.value })}
                                className="w-full rounded border border-transparent px-1.5 py-1 text-sm font-medium text-slate-900 hover:border-slate-200 focus:border-sky-500 focus:outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-2">
                              <input
                                type="number"
                                min={1}
                                value={item.quantidade}
                                onChange={(e) =>
                                  updateItem(item.id, { quantidade: Number(e.target.value) || 1 })
                                }
                                className="w-16 rounded border border-slate-300 px-2 py-1 text-center font-mono-tabular text-sm focus:border-sky-500 focus:outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={item.precoUnitario}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    precoUnitario: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-24 rounded border border-slate-300 px-2 py-1 text-right font-mono-tabular text-sm focus:border-sky-500 focus:outline-none"
                              />
                            </td>
                            <td className="py-2.5 pl-2 text-right font-mono-tabular font-semibold text-slate-900">
                              {formatCurrency(item.subtotal)}
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                aria-label="Remover item"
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
            </div>
          </section>
        </div>

        {/* Right: Commercial Details & Total */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <span className="text-sm font-medium text-slate-600">Total Geral do Orçamento</span>
              <span className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900">
                {formatCurrency(totalGeral)}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">Descrição do Projeto</label>
                <textarea
                  rows={2}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Resumo técnico das peças, acabamento ou modelagem..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Condições de Pagamento</label>
                <input
                  type="text"
                  value={condicoesPagamento}
                  onChange={(e) => setCondicoesPagamento(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Chave Pix</label>
                <input
                  type="text"
                  value={chavePix}
                  onChange={(e) => setChavePix(e.target.value)}
                  placeholder="CNPJ, e-mail, telefone ou chave aleatória"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Garantia</label>
                <input
                  type="text"
                  value={garantia}
                  onChange={(e) => setGarantia(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Observações Adicionais</label>
                <textarea
                  rows={3}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Document Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-4">
          <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Prévia do Orçamento</h2>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  Visualização antes da exportação em PDF
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Fechar prévia"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* A4 Sheet Representation */}
            <div className="overflow-y-auto bg-slate-100 p-3 sm:p-8">
              <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-4 sm:p-8 shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b-2 border-sky-600 pb-5 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {lojaInfo.nomeEmpresa || 'Dreams3D'}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {[lojaInfo.documento, lojaInfo.telefone, lojaInfo.email]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {(lojaInfo.endereco || lojaInfo.enderecoFiscal) && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {lojaInfo.endereco || lojaInfo.enderecoFiscal}
                      </p>
                    )}
                  </div>
                  <div className="sm:text-right">
                    <span className="text-sm font-bold tracking-wide text-slate-900">ORÇAMENTO</span>
                    <p className="mt-1 font-mono-tabular text-xs text-slate-500">
                      Emissão: {formatDateBR(new Date().toISOString())}
                    </p>
                    {draftPreview.cidade && (
                      <p className="text-xs text-slate-600">{draftPreview.cidade}</p>
                    )}
                  </div>
                </div>

                {/* Client Box */}
                <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold text-slate-500">Cliente</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{draftPreview.clienteNome}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {[draftPreview.clienteTelefone, draftPreview.clienteEmail]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {draftPreview.clienteEndereco && (
                    <p className="mt-0.5 text-xs text-slate-500">{draftPreview.clienteEndereco}</p>
                  )}
                </div>

                {draftPreview.descricao && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-slate-800">Descrição do Projeto</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {draftPreview.descricao}
                    </p>
                  </div>
                )}

                {/* Items Table */}
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white">
                        <th className="px-3 py-2 font-semibold">Produto / Serviço</th>
                        <th className="px-3 py-2 text-center font-semibold">Qtd.</th>
                        <th className="px-3 py-2 text-right font-semibold">Unitário</th>
                        <th className="px-3 py-2 text-right font-semibold">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 border-b border-slate-200">
                      {draftPreview.itens.map((it) => (
                        <tr key={it.id}>
                          <td className="px-3 py-2.5 text-slate-900">{it.nome}</td>
                          <td className="px-3 py-2.5 text-center font-mono-tabular">{it.quantidade}</td>
                          <td className="px-3 py-2.5 text-right font-mono-tabular">
                            {formatCurrency(it.precoUnitario)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono-tabular font-semibold">
                            {formatCurrency(it.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-sky-50">
                        <td colSpan={3} className="px-3 py-2.5 text-right font-bold text-sky-900">
                          TOTAL GERAL
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-tabular text-sm font-bold text-sky-900">
                          {formatCurrency(totalGeral)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Conditions */}
                <div className="mt-5 space-y-1.5 text-xs text-slate-600">
                  {draftPreview.condicoesPagamento && (
                    <p>
                      <strong className="text-slate-800">Condições de pagamento:</strong>{' '}
                      {draftPreview.condicoesPagamento}
                    </p>
                  )}
                  {draftPreview.chavePix && (
                    <p>
                      <strong className="text-slate-800">Chave Pix:</strong>{' '}
                      <span className="font-mono-tabular">{draftPreview.chavePix}</span>
                    </p>
                  )}
                  {draftPreview.garantia && (
                    <p>
                      <strong className="text-slate-800">Garantia:</strong> {draftPreview.garantia}
                    </p>
                  )}
                  {draftPreview.observacoes && (
                    <p>
                      <strong className="text-slate-800">Observações:</strong>{' '}
                      {draftPreview.observacoes}
                    </p>
                  )}
                </div>

                {/* Signature */}
                <div className="mt-10 flex flex-col items-center">
                  {lojaInfo.assinaturaDataUrl ? (
                    <img
                      src={lojaInfo.assinaturaDataUrl}
                      alt="Assinatura da empresa"
                      className="h-14 w-auto object-contain"
                    />
                  ) : (
                    <div className="h-10" />
                  )}
                  <div className="w-56 border-t border-slate-400 pt-1.5 text-center">
                    <p className="text-xs font-semibold text-slate-900">
                      {lojaInfo.nomeEmpresa || 'Responsável'}
                    </p>
                    {lojaInfo.documento && (
                      <p className="text-[11px] text-slate-500">{lojaInfo.documento}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
