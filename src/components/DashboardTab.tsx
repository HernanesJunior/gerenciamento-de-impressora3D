import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { gerarRelatorioMensalPDF } from '../services/pdfService';
import { StatusPedido } from '../types';
import {
  formatCurrency,
  formatDateBR,
  getCurrentYearMonth,
  getMonthLabelBR,
} from '../utils/formatters';
import { OrderStatusLabel } from './ui/StatusLabel';

const STATUS_LIST: StatusPedido[] = [
  'Concluído',
  'Em andamento',
  'Pendente',
  'Arquivado',
  'Cancelado',
];

const STATUS_BAR_COLOR: Record<StatusPedido, string> = {
  Concluído: 'bg-emerald-600',
  'Em andamento': 'bg-amber-500',
  Pendente: 'bg-slate-700',
  Arquivado: 'bg-slate-400',
  Cancelado: 'bg-red-500',
};

export function DashboardTab() {
  const { pedidos, clientes, produtos, lojaInfo, notify } = useApp();
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYearMonth());

  const totalFaturamentoGeral = useMemo(
    () =>
      pedidos
        .filter((p) => p.status === 'Concluído')
        .reduce((acc, p) => acc + p.total, 0),
    [pedidos]
  );

  const pedidosPorStatus = useMemo(() => {
    const counts: Record<StatusPedido, number> = {
      Pendente: 0,
      'Em andamento': 0,
      Concluído: 0,
      Arquivado: 0,
      Cancelado: 0,
    };
    for (const p of pedidos) {
      counts[p.status] = (counts[p.status] ?? 0) + 1;
    }
    return counts;
  }, [pedidos]);

  const pedidosDoMes = useMemo(() => {
    return pedidos
      .filter((p) => {
        const dt = new Date(p.dataCriacao);
        if (Number.isNaN(dt.getTime())) return false;
        const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
        return ym === selectedMonth;
      })
      .sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime());
  }, [pedidos, selectedMonth]);

  const concluidosMes = useMemo(
    () => pedidosDoMes.filter((p) => p.status === 'Concluído'),
    [pedidosDoMes]
  );

  const faturamentoMesConcluido = useMemo(
    () => concluidosMes.reduce((acc, p) => acc + p.total, 0),
    [concluidosMes]
  );

  const handleExportMonthlyPDF = () => {
    gerarRelatorioMensalPDF(selectedMonth, pedidosDoMes, lojaInfo);
    notify(`Relatório mensal de ${getMonthLabelBR(selectedMonth)} exportado em PDF.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Financeiro
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Faturamento concluído, contagem por status e emissão de relatório mensal em PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || getCurrentYearMonth())}
            aria-label="Selecionar mês do relatório"
            className="min-h-[44px] w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleExportMonthlyPDF}
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Relatório Mensal PDF
          </button>
        </div>
      </div>

      {/* Top 4 KPIs (2x2 on mobile) */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Faturamento Concluído</p>
          <p className="mt-2 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {formatCurrency(totalFaturamentoGeral)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            Total acumulado
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Pedidos</p>
          <p className="mt-2 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {pedidos.length}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            {pedidosPorStatus['Concluído']} concluídos
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Clientes</p>
          <p className="mt-2 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {clientes.length}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">Cadastrados</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">Produtos</p>
          <p className="mt-2 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {produtos.length}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">No catálogo</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Status Distribution */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Pedidos por Status (Geral)</h2>
          <p className="text-xs text-slate-500">Distribuição completa dos pedidos cadastrados</p>

          <div className="mt-5 space-y-4">
            {STATUS_LIST.map((st) => {
              const count = pedidosPorStatus[st];
              const pct = pedidos.length > 0 ? (count / pedidos.length) * 100 : 0;
              return (
                <div key={st}>
                  <div className="flex items-center justify-between text-xs">
                    <OrderStatusLabel status={st} />
                    <span className="font-mono-tabular font-semibold text-slate-900">
                      {count} <span className="font-normal text-slate-400">({pct.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${STATUS_BAR_COLOR[st]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Monthly Snapshot & Orders */}
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 capitalize">
                Resumo de {getMonthLabelBR(selectedMonth)}
              </h2>
              <p className="text-xs text-slate-500">
                Prévia dos dados incluídos no relatório mensal PDF
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div>
                <span className="text-slate-500">Concluído: </span>
                <span className="font-mono-tabular font-bold text-emerald-700">
                  {formatCurrency(faturamentoMesConcluido)}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Pedidos: </span>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {concluidosMes.length}/{pedidosDoMes.length}
                </span>
              </div>
            </div>
          </div>

          {pedidosDoMes.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              Nenhum pedido registrado no mês selecionado ({getMonthLabelBR(selectedMonth)}).
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {pedidosDoMes.map((ped) => (
                  <div key={ped.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-slate-900">
                          {ped.numero}
                        </span>
                        <OrderStatusLabel status={ped.status} />
                      </div>
                      <p className="mt-1 truncate text-sm font-medium text-slate-800">
                        {ped.clienteNome}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                        {formatDateBR(ped.dataCriacao)}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-slate-900 shrink-0">
                      {formatCurrency(ped.total)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                      <th className="px-5 py-3">Pedido</th>
                      <th className="px-5 py-3">Data</th>
                      <th className="px-5 py-3">Cliente</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pedidosDoMes.map((ped) => (
                      <tr key={ped.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono-tabular font-medium text-slate-900">
                          {ped.numero}
                        </td>
                        <td className="px-5 py-3 font-mono-tabular text-xs text-slate-500">
                          {formatDateBR(ped.dataCriacao)}
                        </td>
                        <td className="px-5 py-3 text-slate-700">{ped.clienteNome}</td>
                        <td className="px-5 py-3">
                          <OrderStatusLabel status={ped.status} />
                        </td>
                        <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-slate-900">
                          {formatCurrency(ped.total)}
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
    </div>
  );
}
