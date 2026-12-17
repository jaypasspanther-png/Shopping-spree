import React from 'react';
import { formatCompactUGX, formatUGX } from '../utils/formatters';

export const CompletionRing: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}> = ({ percentage, size = 128, strokeWidth = 10, label = 'Complete' }) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="goldRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(212, 175, 55, 0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#goldRingGrad)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono-num text-2xl font-semibold text-[var(--accent-bright)]">
          {clamped}%
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">{label}</span>
      </div>
    </div>
  );
};

export interface CategoryBarDatum {
  name: string;
  totalItems: number;
  boughtItems: number;
  recordedCost: number;
}

export const CategoryProgressChart: React.FC<{ data: CategoryBarDatum[] }> = ({ data }) => {
  if (data.length === 0) {
    return <p className="text-sm text-[var(--text-muted)] py-6 text-center">No category data recorded yet.</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((row) => {
        const pct = row.totalItems > 0 ? Math.round((row.boughtItems / row.totalItems) * 100) : 0;
        return (
          <div key={row.name} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-[var(--text-primary)] truncate">{row.name}</span>
              <span className="font-mono-num text-[var(--text-secondary)] shrink-0">
                {row.boughtItems}/{row.totalItems} ({pct}%)
                {row.recordedCost > 0 ? ` · ${formatCompactUGX(row.recordedCost)}` : ''}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-black/70 border border-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#1B5E20] via-[#D4AF37] to-[#FFD700]"
                style={{ width: `${pct}%`, transition: 'width 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DualMetricBarChart: React.FC<{
  series: { label: string; spending: number; savings: number }[];
}> = ({ series }) => {
  const maxVal = Math.max(
    1,
    ...series.flatMap((s) => [s.spending, s.savings])
  );

  if (series.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)] py-8 text-center">
        Record shopping purchases or hustle savings to view monthly trends.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#D4AF37]" />
          Savings
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#2E7D32]" />
          Shopping / Expenses
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 items-end pt-2">
        {series.map((s) => {
          const savPct = Math.max(4, Math.round((s.savings / maxVal) * 100));
          const spdPct = Math.max(4, Math.round((s.spending / maxVal) * 100));
          return (
            <div key={s.label} className="flex flex-col items-center gap-2">
              <div className="h-32 w-full flex items-end justify-center gap-1.5 border-b border-[var(--border-subtle)] pb-1">
                <div
                  title={`Savings: ${formatUGX(s.savings)}`}
                  className="w-4 rounded-t bg-gradient-to-t from-[#9A7B1C] to-[#FFD700]"
                  style={{ height: `${s.savings > 0 ? savPct : 3}%`, opacity: s.savings > 0 ? 1 : 0.25 }}
                />
                <div
                  title={`Spending: ${formatUGX(s.spending)}`}
                  className="w-4 rounded-t bg-gradient-to-t from-[#1B5E20] to-[#4ADE80]"
                  style={{ height: `${s.spending > 0 ? spdPct : 3}%`, opacity: s.spending > 0 ? 1 : 0.25 }}
                />
              </div>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
