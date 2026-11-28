import {
  ArrowUpRight,
  BarChart3,
  Boxes,
  Building2,
  Calculator,
  ClipboardList,
  DollarSign,
  FileText,
  Layers,
  Package,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ModuleId } from '../types';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import { OrderStatusLabel } from './ui/StatusLabel';

interface ModuleCardConfig {
  id: ModuleId;
  numero: string;
  titulo: string;
  subtitulo: string;
  metrica: string;
  icon: typeof Calculator;
  accentBg: string;
  accentText: string;
}

export function HomeOverview() {
  const {
    clientes,
    produtos,
    estoque,
    saldosPorProduto,
    pedidos,
    materiais,
    lojaInfo,
    setActiveModule,
  } = useApp();

  const faturamentoConcluido = pedidos
    .filter((p) => p.status === 'Concluído')
    .reduce((acc, p) => acc + p.total, 0);

  const pedidosAtivos = pedidos.filter(
    (p) => p.status === 'Pendente' || p.status === 'Em andamento'
  ).length;

  const saldoTotalUnidades = Object.values(saldosPorProduto).reduce((acc, v) => acc + v, 0);

  const modules: ModuleCardConfig[] = [
    {
      id: 'calculadora',
      numero: '01',
      titulo: 'Calculadora 3D',
      subtitulo: 'Custo de filamento, energia, depreciação, perdas e lucro.',
      metrica: `${materiais.length} materiais salvos`,
      icon: Calculator,
      accentBg: 'bg-sky-50 group-hover:bg-sky-600',
      accentText: 'text-sky-700 group-hover:text-white',
    },
    {
      id: 'clientes',
      numero: '02',
      titulo: 'Clientes',
      subtitulo: 'Contatos, e-mails e endereços para propostas e pedidos.',
      metrica: `${clientes.length} cadastrados`,
      icon: Users,
      accentBg: 'bg-slate-100 group-hover:bg-slate-900',
      accentText: 'text-slate-700 group-hover:text-white',
    },
    {
      id: 'produtos',
      numero: '03',
      titulo: 'Produtos',
      subtitulo: 'Catálogo de peças 3D com preços unitários e detalhes.',
      metrica: `${produtos.length} no catálogo`,
      icon: Package,
      accentBg: 'bg-lime-50 group-hover:bg-lime-600',
      accentText: 'text-lime-700 group-hover:text-white',
    },
    {
      id: 'estoque',
      numero: '04',
      titulo: 'Controle de Estoque',
      subtitulo: 'Entradas, saídas e saldo calculado automaticamente.',
      metrica: `${saldoTotalUnidades} un. (${estoque.length} mov.)`,
      icon: Boxes,
      accentBg: 'bg-sky-50 group-hover:bg-sky-600',
      accentText: 'text-sky-700 group-hover:text-white',
    },
    {
      id: 'orcamento',
      numero: '05',
      titulo: 'Orçamentos',
      subtitulo: 'Proposta comercial com prévia, PDF e conversão em pedido.',
      metrica: 'Exportação em PDF',
      icon: FileText,
      accentBg: 'bg-slate-100 group-hover:bg-slate-900',
      accentText: 'text-slate-700 group-hover:text-white',
    },
    {
      id: 'pedidos',
      numero: '06',
      titulo: 'Gestão de Pedidos',
      subtitulo: 'Status de produção, conclusão e recibos em PDF.',
      metrica: `${pedidosAtivos} abertos · ${pedidos.length} total`,
      icon: ClipboardList,
      accentBg: 'bg-lime-50 group-hover:bg-lime-600',
      accentText: 'text-lime-700 group-hover:text-white',
    },
    {
      id: 'dashboard',
      numero: '07',
      titulo: 'Dashboard',
      subtitulo: 'Faturamento concluído, status e relatório mensal PDF.',
      metrica: formatCurrency(faturamentoConcluido),
      icon: BarChart3,
      accentBg: 'bg-sky-50 group-hover:bg-sky-600',
      accentText: 'text-sky-700 group-hover:text-white',
    },
    {
      id: 'loja',
      numero: '08',
      titulo: 'Dados da Empresa',
      subtitulo: 'Cadastro fiscal, ViaCEP e assinatura manual.',
      metrica: lojaInfo.nomeEmpresa || 'Configurar',
      icon: Building2,
      accentBg: 'bg-slate-100 group-hover:bg-slate-900',
      accentText: 'text-slate-700 group-hover:text-white',
    },
  ];

  const recentOrders = [...pedidos]
    .sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Studio Hero Banner */}
      <section className="studio-grid-bg relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] p-5 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="shrink-0 rounded-2xl border border-slate-800 bg-[#05080F] p-2 shadow-inner">
              <img
                src="/assets/aistudio/Captura_de_tela_2026-11-27_233226_8e7b8718.png"
                alt="Logo Dreams3D"
                className="h-16 w-22 object-contain sm:h-24 sm:w-36"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-sky-400">
                {lojaInfo.nomeEmpresa || 'Gestão para Impressão 3D'}
              </p>
              <h1 className="mt-0.5 text-xl font-bold tracking-tight text-white sm:text-3xl">
                Dreams3D
              </h1>
              <p className="mt-1.5 hidden max-w-xl text-sm leading-relaxed text-slate-300 sm:block">
                Centralize cálculo de custos de impressão, clientes, catálogo de peças, estoque, orçamentos em PDF e controle financeiro em um só painel.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveModule('calculadora')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Calculator className="h-4 w-4 text-lime-400" />
              Calculadora
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('orcamento')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-sky-500 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4" />
              Orçamento
            </button>
          </div>
        </div>
      </section>

      {/* Quick Stats Strip (2x2 on mobile, 4 columns on desktop) */}
      <section aria-label="Estatísticas rápidas" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Faturamento</p>
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
              <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {formatCurrency(faturamentoConcluido)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            {pedidos.filter((p) => p.status === 'Concluído').length} concluídos
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Pedidos Ativos</p>
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700 shrink-0">
              <ClipboardList className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {pedidosAtivos}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            {pedidos.length} total
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Clientes</p>
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 shrink-0">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {clientes.length}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">Cadastrados</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">Produtos</p>
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-lime-50 text-lime-700 shrink-0">
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-2xl font-bold text-slate-900">
            {produtos.length}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] sm:text-xs text-slate-500 truncate">
            {saldoTotalUnidades} un. em saldo
          </p>
        </div>
      </section>

      {/* 8 Modules Grid (2 cols on mobile, 4 cols on desktop) */}
      <section aria-label="Módulos do sistema">
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
              Módulos do Sistema
            </h2>
            <p className="text-xs text-slate-500">Toque para abrir qualquer ferramenta</p>
          </div>
          <span className="font-mono-tabular text-xs text-slate-500">8 módulos</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 active:scale-[0.98] hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl transition-colors duration-150 ${mod.accentBg} ${mod.accentText}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="font-mono-tabular text-[11px] font-medium text-slate-400">
                        {mod.numero}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-600" />
                    </div>
                  </div>

                  <h3 className="mt-3 sm:mt-4 text-sm sm:text-base font-semibold text-slate-900">
                    {mod.titulo}
                  </h3>
                  <p className="mt-1 hidden text-xs sm:text-sm leading-relaxed text-slate-600 sm:block">
                    {mod.subtitulo}
                  </p>
                </div>

                <div className="mt-3 sm:mt-5 border-t border-slate-100 pt-2.5 sm:pt-3">
                  <span className="font-mono-tabular block truncate text-[11px] sm:text-xs font-medium text-slate-600">
                    {mod.metrica}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Orders: Cards on Mobile, Table on Desktop */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pedidos Recentes</h2>
            <p className="text-xs text-slate-500">Últimas movimentações registradas</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('pedidos')}
            className="min-h-[40px] px-2 text-xs sm:text-sm font-medium text-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
          >
            Ver todos
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">Nenhum pedido registrado ainda.</p>
            <p className="mt-1 text-xs text-slate-500">
              Inicie pela Calculadora 3D ou crie um Orçamento para gerar seu primeiro pedido.
            </p>
            <button
              type="button"
              onClick={() => setActiveModule('orcamento')}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              Criar Primeiro Orçamento
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Tap List */}
            <div className="divide-y divide-slate-100 md:hidden">
              {recentOrders.map((ped) => (
                <button
                  key={ped.id}
                  type="button"
                  onClick={() => setActiveModule('pedidos')}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-slate-50"
                >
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
                  <div className="text-right shrink-0">
                    <p className="font-mono-tabular text-sm font-bold text-slate-900">
                      {formatCurrency(ped.total)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Pedido</th>
                    <th className="px-6 py-3">Cliente</th>
                    <th className="px-6 py-3">Data</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((ped) => (
                    <tr
                      key={ped.id}
                      onClick={() => setActiveModule('pedidos')}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-6 py-3.5 font-mono-tabular font-semibold text-slate-900">
                        {ped.numero}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700">{ped.clienteNome}</td>
                      <td className="px-6 py-3.5 font-mono-tabular text-xs text-slate-500">
                        {formatDateBR(ped.dataCriacao)}
                      </td>
                      <td className="px-6 py-3.5">
                        <OrderStatusLabel status={ped.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular font-semibold text-slate-900">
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
  );
}
