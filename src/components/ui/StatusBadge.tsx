import { CheckCircle2, FileWarning } from 'lucide-react';
import type { VerificationStatus } from '../../config/storeConfig';
import { STOCK_STATUS_META, type StockStatus } from '../../data/medicines';

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: VerificationStatus;
  compact?: boolean;
}) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-deep/25 bg-emerald-mist px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-ink">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        {compact ? 'Verified' : 'Verified Record'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-brass-line bg-brass-soft px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-brass-deep">
      <FileWarning className="h-3 w-3 shrink-0" />
      {compact ? 'Placeholder' : 'Placeholder · Verify'}
    </span>
  );
}

export function StockStatusBadge({ status }: { status: StockStatus }) {
  const meta = STOCK_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
