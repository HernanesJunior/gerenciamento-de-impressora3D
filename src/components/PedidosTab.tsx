import { useMemo, useState } from 'react';
import {
  ClipboardList,
  Eye,
  FileCheck2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { gerarReciboPedidoPDF } from '../services/pdfService';
import { Pedido, StatusPedido } from '../types';
import { formatCurrency, formatDateBR, formatDateTimeBR } from '../utils/formatters';
import { OrderStatusLabel } from './ui/StatusLabel';

const STATUS_OPTIONS: StatusPedido[] = [
  'Pendente',
  'Em andamento',
  'Concluído',
  'Arquivado',
  'Cancelado',
];

export function PedidosTab() {
  const { pedidos, lojaInfo, updatePedidoStatus, deletePedido, notify, setActiveModule } =
    useApp();

  const [statusFiltro, setStatusFiltro] = useState<'Todos' | StatusPedido>('Todos');
  const [busca, setBusca] = useState('');
  const [pedidoDetalhe, setPedidoDetalhe] = useState<Pedido | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredPedidos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return [...pedidos]
      .sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime())
      .filter((p) => {
        if (statusFiltro !== 'Todos' && p.status !== statusFiltro) return false;
        if (!q) return true;
        return (
          p.numero.toLowerCase().includes(q) ||
          p.clienteNome.toLowerCase().includes(q) ||
          p.itens.some((it) => it.nome.toLowerCase().includes(q))
        );
      });
  }, [pedidos, statusFiltro, busca]);

  const handleGerarRecibo = (pedido: Pedido) => {
    gerarReciboPedidoPDF(pedido, lojaInfo);
    notify(`Recibo de ${pedido.numero} baixado em PDF.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Gestão de Pedidos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Altere o status de produção, registre conclusões automáticas e emita recibos em PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('orcamento')}
          className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          Novo via Orçamento
        </button>
      </div>

      {/* Filters & Search */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {(['Todos', ...STATUS_OPTIONS] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFiltro(st)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFiltro === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar pedido, cliente ou peça..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        {filteredPedidos.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <ClipboardList className="h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Nenhum pedido encontrado para os filtros aplicados.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Converta um cálculo na Calculadora 3D ou crie um orçamento para gerar pedidos.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredPedidos.map((ped) => (
                <div key={ped.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-sm font-bold text-slate-900">
                          {ped.numero}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {ped.origem === 'calculadora'
                            ? 'Calculadora'
                            : ped.origem === 'orcamento'
                              ? 'Orçamento'
                              : 'Manual'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-slate-800">
                        {ped.clienteNome}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-base font-bold text-slate-900 shrink-0">
                      {formatCurrency(ped.total)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {ped.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')}
                  </p>

                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-500">
                    <span>Criado: {formatDateBR(ped.dataCriacao)}</span>
                    {ped.status === 'Concluído' && ped.dataConclusao && (
                      <span className="text-emerald-700 font-medium">
                        Concl.: {formatDateBR(ped.dataConclusao)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={ped.status}
                      onChange={(e) =>
                        updatePedidoStatus(ped.id, e.target.value as StatusPedido)
                      }
                      aria-label={`Status do pedido ${ped.numero}`}
                      className="min-h-[42px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-sky-500 focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    {ped.status === 'Concluído' && (
                      <button
                        type="button"
                        onClick={() => handleGerarRecibo(ped)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800"
                      >
                        <FileCheck2 className="h-4 w-4" />
                        Recibo
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPedidoDetalhe(ped)}
                      className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-700"
                      aria-label={`Detalhes do pedido ${ped.numero}`}
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    {confirmDeleteId === ped.id ? (
                      <div className="flex w-full items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            deletePedido(ped.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[40px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white"
                        >
                          Confirmar Exclusão
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] rounded-lg border border-slate-200 px-3 text-xs text-slate-600"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(ped.id)}
                        className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 text-red-600"
                        aria-label={`Excluir pedido ${ped.numero}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
                    <th className="px-5 py-3">Pedido</th>
                    <th className="px-5 py-3">Cliente</th>
                    <th className="px-5 py-3">Itens</th>
                    <th className="px-5 py-3">Criado / Conclusão</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPedidos.map((ped) => (
                    <tr key={ped.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {ped.numero}
                        </span>
                        <p className="text-[11px] text-slate-500">
                          {ped.origem === 'calculadora'
                            ? 'Via Calculadora'
                            : ped.origem === 'orcamento'
                              ? 'Via Orçamento'
                              : 'Manual'}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800">{ped.clienteNome}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                        {ped.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-500">
                        <div>{formatDateBR(ped.dataCriacao)}</div>
                        {ped.status === 'Concluído' && ped.dataConclusao && (
                          <div className="text-emerald-700">
                            Concl.: {formatDateBR(ped.dataConclusao)}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={ped.status}
                          onChange={(e) =>
                            updatePedidoStatus(ped.id, e.target.value as StatusPedido)
                          }
                          aria-label={`Status do pedido ${ped.numero}`}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-900">
                        {formatCurrency(ped.total)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {confirmDeleteId === ped.id ? (
                          <span className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                deletePedido(ped.id);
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
                            {ped.status === 'Concluído' && (
                              <button
                                type="button"
                                onClick={() => handleGerarRecibo(ped)}
                                title="Gerar Recibo em PDF"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                              >
                                <FileCheck2 className="h-3.5 w-3.5" />
                                Recibo
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setPedidoDetalhe(ped)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              aria-label={`Detalhes do pedido ${ped.numero}`}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(ped.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              aria-label={`Excluir pedido ${ped.numero}`}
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

      {/* Order Details Modal */}
      {pedidoDetalhe && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-mono-tabular text-lg font-bold text-slate-900">
                    {pedidoDetalhe.numero}
                  </h2>
                  <OrderStatusLabel status={pedidoDetalhe.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Criado em {formatDateTimeBR(pedidoDetalhe.dataCriacao)}
                  {pedidoDetalhe.dataConclusao
                    ? ` · Concluído em ${formatDateTimeBR(pedidoDetalhe.dataConclusao)}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPedidoDetalhe(null)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Fechar detalhes"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-medium text-slate-500">Cliente</p>
                <p className="font-semibold text-slate-900">{pedidoDetalhe.clienteNome}</p>
                {(pedidoDetalhe.clienteTelefone || pedidoDetalhe.clienteEmail) && (
                  <p className="mt-0.5 text-xs text-slate-600">
                    {[pedidoDetalhe.clienteTelefone, pedidoDetalhe.clienteEmail]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">Itens do Pedido</p>
                <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {pedidoDetalhe.itens.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">{it.nome}</p>
                        <p className="text-slate-500 font-mono-tabular">
                          {it.quantidade} un. x {formatCurrency(it.precoUnitario)}
                        </p>
                      </div>
                      <span className="font-mono-tabular font-semibold text-slate-900 shrink-0">
                        {formatCurrency(it.subtotal)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900">
                    <span>Total</span>
                    <span className="font-mono-tabular">{formatCurrency(pedidoDetalhe.total)}</span>
                  </div>
                </div>
              </div>

              {pedidoDetalhe.descricao && (
                <div>
                  <p className="text-xs font-semibold text-slate-700">Descrição / Detalhes</p>
                  <p className="mt-1 text-xs text-slate-600">{pedidoDetalhe.descricao}</p>
                </div>
              )}

              {(pedidoDetalhe.condicoesPagamento ||
                pedidoDetalhe.garantia ||
                pedidoDetalhe.observacoes) && (
                <div className="space-y-1 text-xs text-slate-600">
                  {pedidoDetalhe.condicoesPagamento && (
                    <p>
                      <strong className="text-slate-800">Pagamento:</strong>{' '}
                      {pedidoDetalhe.condicoesPagamento}
                    </p>
                  )}
                  {pedidoDetalhe.garantia && (
                    <p>
                      <strong className="text-slate-800">Garantia:</strong>{' '}
                      {pedidoDetalhe.garantia}
                    </p>
                  )}
                  {pedidoDetalhe.observacoes && (
                    <p>
                      <strong className="text-slate-800">Observações:</strong>{' '}
                      {pedidoDetalhe.observacoes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPedidoDetalhe(null)}
                className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Fechar
              </button>
              {pedidoDetalhe.status === 'Concluído' && (
                <button
                  type="button"
                  onClick={() => handleGerarRecibo(pedidoDetalhe)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  <FileCheck2 className="h-4 w-4" />
                  Gerar Recibo PDF
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
