import { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Boxes,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  FileText,
  Home,
  Info,
  LayoutGrid,
  Menu,
  Package,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ModuleId } from '../types';
import { CalculadoraTab } from './CalculadoraTab';
import { ClientesTab } from './ClientesTab';
import { DashboardTab } from './DashboardTab';
import { EstoqueTab } from './EstoqueTab';
import { HomeOverview } from './HomeOverview';
import { LojaTab } from './LojaTab';
import { OfflineIndicator } from './OfflineIndicator';
import { OrcamentoTab } from './OrcamentoTab';
import { PedidosTab } from './PedidosTab';
import { ProdutosTab } from './ProdutosTab';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', shortLabel: 'Início', icon: Home },
  { id: 'calculadora', label: 'Calculadora 3D', shortLabel: 'Calcular', icon: Calculator },
  { id: 'clientes', label: 'Clientes', shortLabel: 'Clientes', icon: Users },
  { id: 'produtos', label: 'Produtos', shortLabel: 'Produtos', icon: Package },
  { id: 'estoque', label: 'Controle de Estoque', shortLabel: 'Estoque', icon: Boxes },
  { id: 'orcamento', label: 'Orçamentos', shortLabel: 'Orçamento', icon: FileText },
  { id: 'pedidos', label: 'Pedidos', shortLabel: 'Pedidos', icon: ClipboardList },
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: BarChart3 },
  { id: 'loja', label: 'Dados da Empresa', shortLabel: 'Empresa', icon: Building2 },
];

const MOBILE_PRIMARY_TABS: ModuleId[] = ['inicio', 'calculadora', 'orcamento', 'pedidos'];

export function AppShell() {
  const { activeModule, setActiveModule, toasts, dismissToast, lojaInfo } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'inicio':
        return <HomeOverview />;
      case 'calculadora':
        return <CalculadoraTab />;
      case 'clientes':
        return <ClientesTab />;
      case 'produtos':
        return <ProdutosTab />;
      case 'estoque':
        return <EstoqueTab />;
      case 'orcamento':
        return <OrcamentoTab />;
      case 'pedidos':
        return <PedidosTab />;
      case 'dashboard':
        return <DashboardTab />;
      case 'loja':
        return <LojaTab />;
    }
  };

  const isSecondaryActive = !MOBILE_PRIMARY_TABS.includes(activeModule);

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900 lg:flex">
      {/* Desktop Obsidian Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-800 lg:bg-[#0B1120] lg:text-slate-300">
        <div className="border-b border-slate-800/80 px-4 py-4">
          <button
            type="button"
            onClick={() => handleSelectModule('inicio')}
            className="flex w-full items-center gap-3 rounded-xl bg-[#05080F] p-2 text-left transition-colors hover:bg-slate-900"
          >
            <img
              src="/assets/aistudio/Captura_de_tela_2026-11-27_233226_8e7b8718.png"
              alt="Logo Dreams3D"
              className="h-11 w-16 rounded-lg object-contain shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              Dreams3D
            </span>
          </button>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                  active
                    ? 'bg-sky-500/15 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-500'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-slate-800/80 p-4 text-xs text-slate-400">
          <PWAInstallButton variant="sidebar" />
          <div>
            <p className="font-medium text-slate-200 truncate">
              {lojaInfo.nomeEmpresa || 'Dreams3D'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Armazenamento local neste dispositivo
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Sheet Menu for All 8 Modules */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-slate-800 bg-[#0B1120] p-4 pb-8 text-slate-100 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-700" />
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/Captura_de_tela_2026-11-27_233226_8e7b8718.png"
                  alt="Logo Dreams3D"
                  className="h-9 w-13 rounded-md bg-[#05080F] object-contain p-0.5 shrink-0"
                />
                <span className="font-display text-base font-bold text-white">
                  Todos os Módulos
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-4 grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    className={`flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-sky-500/50 bg-sky-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 active:bg-slate-800'
                    }`}
                  >
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (non-sticky on mobile so bottom bar obeys 15% sticky height cap; sticky on desktop) */}
        <header className="relative z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:h-16 sm:px-6 lg:sticky lg:top-0 lg:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 active:bg-slate-100 lg:hidden shrink-0"
              aria-label="Abrir menu de módulos"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelectModule('inicio')}
                className="font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap"
              >
                Dreams3D
              </button>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            {activeModule !== 'orcamento' && (
              <button
                type="button"
                onClick={() => handleSelectModule('orcamento')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sky-700 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden min-[380px]:inline">Novo Orçamento</span>
                <span className="min-[380px]:hidden">Orçar</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport with bottom padding for mobile tab bar */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          {renderModule()}
        </main>
      </div>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Navegação rápida mobile"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-5 items-center border-t border-slate-200/90 bg-white/95 backdrop-blur-md lg:hidden"
      >
        {MOBILE_PRIMARY_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectModule(id)}
              className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-sky-600' : 'text-slate-500 active:text-slate-900'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] font-medium tracking-tight leading-none">
                {item.shortLabel}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors ${
            isSecondaryActive || mobileMenuOpen
              ? 'text-sky-600'
              : 'text-slate-500 active:text-slate-900'
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          <span className="text-[10px] font-medium tracking-tight leading-none">Módulos</span>
        </button>
      </nav>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-16 right-3 left-3 z-50 flex flex-col gap-2 sm:left-auto sm:bottom-5 sm:right-5 sm:max-w-sm lg:bottom-5">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-lg"
            >
              <div className="flex items-center gap-2.5">
                {t.type === 'success' && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
                {t.type === 'error' && (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                )}
                {t.type === 'info' && <Info className="h-4 w-4 shrink-0 text-sky-600" />}
                <span className="text-slate-800">{t.text}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center text-slate-400 hover:text-slate-600"
                aria-label="Fechar notificação"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
}
