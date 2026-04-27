interface Props {
  label: string;
  value: number | string;
  description?: string;
}

export function StatsCard({ label, value, description }: Props) {
  return (
    <div className="rounded-lg border border-border bg-surface-overlay p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
        {label}
      </p>
      <p className="text-3xl font-bold text-ink">{value}</p>
      {description && (
        <p className="text-xs text-ink-muted mt-1">{description}</p>
      )}
    </div>
  );
}
