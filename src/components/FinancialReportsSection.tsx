import React, { useMemo } from 'react';
import { Download, FileText } from 'lucide-react';
import { AppData } from '../types/empire';
import { computeShoppingSummary, formatUGX, getItemLineTotal } from '../utils/formatters';
import { exportFinancialPDF, exportShoppingCSV } from '../utils/storage';
import { CategoryProgressChart, CompletionRing, DualMetricBarChart } from './Charts';

interface FinancialReportsSectionProps {
  data: AppData;
}

export const FinancialReportsSection: React.FC<FinancialReportsSectionProps> = ({ data }) => {
  const summary = useMemo(() => computeShoppingSummary(data.items), [data.items]);

  const categoryBreakdown = useMemo(() => {
    return data.categories.map((c) => {
      const catItems = data.items.filter((i) => i.categoryId === c.id);
      const bought = catItems.filter((i) => i.bought).length;
      const recordedCost = catItems.reduce((acc, i) => acc + (getItemLineTotal(i) ?? 0), 0);
      return {
        name: c.name,
        totalItems: catItems.length,
        boughtItems: bought,
        recordedCost,
      };
    });
  }, [data.categories, data.items]);

  const monthlySeries = useMemo(() => {
    const map = new Map<string, { spending: number; savings: number }>();
    data.items.forEach((it) => {
      if (it.bought && it.purchaseDate) {
        const m = it.purchaseDate.slice(0, 7);
        const cur = map.get(m) ?? { spending: 0, savings: 0 };
        cur.spending += getItemLineTotal(it) ?? 0;
        map.set(m, cur);
      }
    });
    data.hustleEntries.forEach((h) => {
      const m = h.date.slice(0, 7);
      const cur = map.get(m) ?? { spending: 0, savings: 0 };
      cur.savings += h.amountSaved;
      cur.spending += h.amountSpent;
      map.set(m, cur);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([label, vals]) => ({ label, ...vals }));
  }, [data.items, data.hustleEntries]);

  const savingsProgress = useMemo(() => {
    const totalTarget = data.wealth.savingsGoals.reduce((a, g) => a + g.targetAmount, 0);
    const totalSaved = data.wealth.savingsGoals.reduce((a, g) => a + g.savedAmount, 0);
    return {
      totalTarget,
      totalSaved,
      pct: totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0,
    };
  }, [data.wealth.savingsGoals]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY FINANCIAL REPORTS
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Comprehensive analytics across monthly spending, savings, categories, and goal progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportShoppingCSV(data)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-black/70 text-xs font-semibold text-[var(--accent-bright)] hover:bg-black min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportFinancialPDF(data)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold hover:brightness-110 min-h-[42px]"
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Report Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="luxury-card rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs text-[var(--text-muted)]">Bought vs Not Bought</span>
            <div className="font-mono-num text-xl font-bold text-[var(--accent-bright)]">
              {summary.boughtItemsCount} / {summary.unboughtItemsCount}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {summary.boughtItemsCount} bought · {summary.unboughtItemsCount} pending
            </p>
          </div>
          <CompletionRing percentage={summary.completionPercentage} size={96} strokeWidth={9} label="Bought" />
        </div>

        <div className="luxury-card rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs text-[var(--text-muted)]">Savings Goal Progress</span>
            <div className="font-mono-num text-xl font-bold text-[var(--accent-gold)]">
              {formatUGX(savingsProgress.totalSaved)}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {savingsProgress.totalTarget > 0
                ? `of ${formatUGX(savingsProgress.totalTarget)} goal target`
                : 'No active savings goals'}
            </p>
          </div>
          <CompletionRing percentage={savingsProgress.pct} size={96} strokeWidth={9} label="Goals" />
        </div>

        <div className="luxury-card rounded-2xl p-6 flex flex-col justify-center space-y-2">
          <span className="text-xs text-[var(--text-muted)]">Financial Integrity Summary</span>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Recorded Spent</span>
            <span className="font-mono-num font-semibold text-[var(--emerald-text)]">
              {formatUGX(summary.amountSpent)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Unbought Recorded</span>
            <span className="font-mono-num font-semibold text-[var(--text-primary)]">
              {formatUGX(summary.unboughtRecordedCost)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Total Saved</span>
            <span className="font-mono-num font-semibold text-[var(--accent-bright)]">
              {formatUGX(data.wealth.totalMoneySaved)}
            </span>
          </div>
          {summary.hasMissingPrices && (
            <p className="text-[11px] text-[var(--text-muted)] pt-1">
              Note: {summary.unpricedItemsCount} items have &ldquo;Not Set&rdquo; prices.
            </p>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
            Monthly Savings &amp; Spending
          </h3>
          <DualMetricBarChart series={monthlySeries} />
        </div>

        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
            Purchases by Category
          </h3>
          <div className="max-h-80 overflow-y-auto pr-2">
            <CategoryProgressChart data={categoryBreakdown} />
          </div>
        </div>
      </div>
    </div>
  );
};
