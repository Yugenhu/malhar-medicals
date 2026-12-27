import { CheckCircle2, Clock, FileWarning, MinusCircle, XCircle } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import type { StockStatus } from '../../data/medicines';

export type ComplianceStatus = 'verified' | 'pending' | 'expired' | 'placeholder' | 'not_applicable';

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: ComplianceStatus;
  compact?: boolean;
}) {
  const { t } = useLocale();

  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/25 bg-emerald-mist px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        {t('common.verified')}
      </span>
    );
  }
  if (status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-red-700">
        <XCircle className="h-3 w-3 shrink-0" />
        {t('common.expired')}
      </span>
    );
  }
  if (status === 'not_applicable') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-stone-soft px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-charcoal-muted">
        <MinusCircle className="h-3 w-3 shrink-0" />
        {t('common.notApplicable')}
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-brass-line bg-brass-soft px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-brass-deep">
        <Clock className="h-3 w-3 shrink-0" />
        {compact ? t('common.placeholder') : t('common.pending')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-brass-line bg-brass-soft px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-brass-deep">
      <FileWarning className="h-3 w-3 shrink-0" />
      {compact ? t('common.illustrative') : t('common.pending')}
    </span>
  );
}

export function StockStatusBadge({ status }: { status: StockStatus }) {
  const { t } = useLocale();
  const styles: Record<StockStatus, { label: string; dot: string; badge: string }> = {
    in_stock: {
      label: t('stock.inStock'),
      dot: 'bg-emerald-deep',
      badge: 'bg-emerald-mist text-emerald-ink border-emerald-deep/20',
    },
    low_stock: {
      label: t('stock.lowStock'),
      dot: 'bg-brass',
      badge: 'bg-brass-soft text-brass-deep border-brass-line',
    },
    out_of_stock: {
      label: t('stock.outOfStock'),
      dot: 'bg-charcoal-muted',
      badge: 'bg-stone-soft text-charcoal-soft border-stone-line',
    },
  };
  const meta = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
