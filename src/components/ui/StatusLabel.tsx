import { CheckCircle2, Clock, Loader2, Archive, XCircle } from 'lucide-react';
import { StatusPedido } from '../../types';

export function OrderStatusLabel({ status }: { status: StatusPedido }) {
  switch (status) {
    case 'Concluído':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Concluído</span>
        </span>
      );
    case 'Em andamento':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <Loader2 className="h-3.5 w-3.5 shrink-0" />
          <span>Em andamento</span>
        </span>
      );
    case 'Pendente':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>Pendente</span>
        </span>
      );
    case 'Arquivado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Archive className="h-3.5 w-3.5 shrink-0" />
          <span>Arquivado</span>
        </span>
      );
    case 'Cancelado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Cancelado</span>
        </span>
      );
  }
}
