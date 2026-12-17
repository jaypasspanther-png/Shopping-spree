import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { AppData, BudgetAllocation, SavingsGoal, WealthState } from '../types/empire';
import { computeShoppingSummary, formatUGX, getItemLineTotal, uid } from '../utils/formatters';
import { DualMetricBarChart } from './Charts';

interface WealthTrackerSectionProps {
  data: AppData;
  onUpdateWealth: (wealth: WealthState) => void;
}

export const WealthTrackerSection: React.FC<WealthTrackerSectionProps> = ({
  data,
  onUpdateWealth,
}) => {
  const { wealth, items, categories, hustleEntries } = data;
  const summary = useMemo(() => computeShoppingSummary(items), [items]);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('0');
  const [goalDate, setGoalDate] = useState('');
  const [goalNotes, setGoalNotes] = useState('');

  const [allocCatId, setAllocCatId] = useState(categories[0]?.id ?? '');
  const [allocAmount, setAllocAmount] = useState('');

  const remainingBudget =
    wealth.shoppingBudgetLimit !== null
      ? wealth.shoppingBudgetLimit - summary.amountSpent
      : null;

  const monthlySeries = useMemo(() => {
    const map = new Map<string, { spending: number; savings: number }>();
    items.forEach((it) => {
      if (it.bought && it.purchaseDate) {
        const m = it.purchaseDate.slice(0, 7);
        const cur = map.get(m) ?? { spending: 0, savings: 0 };
        cur.spending += getItemLineTotal(it) ?? 0;
        map.set(m, cur);
      }
    });
    hustleEntries.forEach((h) => {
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
  }, [items, hustleEntries]);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(goalTarget);
    if (!goalTitle.trim() || Number.isNaN(target) || target <= 0) return;
    const newGoal: SavingsGoal = {
      id: uid('goal'),
      title: goalTitle.trim(),
      targetAmount: target,
      savedAmount: Math.max(0, Number(goalSaved) || 0),
      targetDate: goalDate,
      notes: goalNotes.trim(),
    };
    onUpdateWealth({
      ...wealth,
      savingsGoals: [...wealth.savingsGoals, newGoal],
    });
    setGoalTitle('');
    setGoalTarget('');
    setGoalSaved('0');
    setGoalDate('');
    setGoalNotes('');
  };

  const handleUpdateGoalSaved = (id: string, val: number) => {
    onUpdateWealth({
      ...wealth,
      savingsGoals: wealth.savingsGoals.map((g) =>
        g.id === id ? { ...g, savedAmount: Math.max(0, val) } : g
      ),
    });
  };

  const handleDeleteGoal = (id: string) => {
    onUpdateWealth({
      ...wealth,
      savingsGoals: wealth.savingsGoals.filter((g) => g.id !== id),
    });
  };

  const handleAddAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(allocAmount);
    if (!allocCatId || Number.isNaN(amt) || amt < 0) return;
    const existing = wealth.budgetAllocations.find((b) => b.categoryId === allocCatId);
    let next: BudgetAllocation[];
    if (existing) {
      next = wealth.budgetAllocations.map((b) =>
        b.categoryId === allocCatId ? { ...b, allocatedAmount: amt } : b
      );
    } else {
      next = [...wealth.budgetAllocations, { id: uid('alloc'), categoryId: allocCatId, allocatedAmount: amt }];
    }
    onUpdateWealth({ ...wealth, budgetAllocations: next });
    setAllocAmount('');
  };

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
          MY WEALTH TRACKER
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          EVERY SHILLING BUILDS THE DREAM. · Savings are tracked strictly apart from shopping expenditure.
        </p>
      </div>

      {summary.hasMissingPrices && (
        <div className="luxury-card rounded-xl p-4 flex items-start gap-3 border-[var(--border-strong)]">
          <AlertTriangle className="w-5 h-5 text-[var(--accent-bright)] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
            <strong className="text-[var(--accent-bright)]">Incomplete Cost Notice:</strong>{' '}
            {summary.unpricedItemsCount} shopping item(s) currently have &ldquo;Not Set&rdquo; prices.
            Unknown prices are never treated as free (UGX 0); recorded shopping totals reflect only items with entered prices.
          </div>
        </div>
      )}

      {/* Top Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Total Recorded Shopping Cost</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--accent-bright)]">
            {summary.pricedItemsCount > 0 ? formatUGX(summary.totalRecordedCost) : 'Not Set'}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            {summary.hasMissingPrices ? `Incomplete (${summary.unpricedItemsCount} Not Set)` : 'Complete pricing'}
          </span>
        </div>

        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Total Amount Spent (Shopping)</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--emerald-text)]">
            {formatUGX(summary.amountSpent)}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Sum of bought items with recorded prices
          </span>
        </div>

        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Total Money Saved</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--accent-gold)]">
            {formatUGX(wealth.totalMoneySaved)}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Dedicated wealth reserve (not spending)
          </span>
        </div>

        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Remaining Shopping Budget</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            {remainingBudget === null ? 'Not Set' : formatUGX(remainingBudget)}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            {wealth.shoppingBudgetLimit === null
              ? 'Set a shopping budget cap below'
              : `Of ${formatUGX(wealth.shoppingBudgetLimit)} limit`}
          </span>
        </div>

        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Monthly Savings Target</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--accent-bright)]">
            {formatUGX(wealth.monthlySavingsTarget)}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Target monthly reserve growth</span>
        </div>

        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Monthly Living Expenses</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            {formatUGX(wealth.monthlyExpenses)}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Recurring baseline monthly outlay</span>
        </div>
      </div>

      {/* Editable Core Wealth Parameters */}
      <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Wealth &amp; Budget Settings
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">
              Total Money Saved (UGX)
            </label>
            <input
              type="number"
              min={0}
              value={wealth.totalMoneySaved}
              onChange={(e) =>
                onUpdateWealth({
                  ...wealth,
                  totalMoneySaved: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">
              Shopping Budget Limit (UGX)
            </label>
            <input
              type="number"
              min={0}
              value={wealth.shoppingBudgetLimit ?? ''}
              placeholder="Optional cap"
              onChange={(e) =>
                onUpdateWealth({
                  ...wealth,
                  shoppingBudgetLimit:
                    e.target.value.trim() === '' ? null : Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">
              Monthly Savings Target (UGX)
            </label>
            <input
              type="number"
              min={0}
              value={wealth.monthlySavingsTarget}
              onChange={(e) =>
                onUpdateWealth({
                  ...wealth,
                  monthlySavingsTarget: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">
              Monthly Expenses (UGX)
            </label>
            <input
              type="number"
              min={0}
              value={wealth.monthlyExpenses}
              onChange={(e) =>
                onUpdateWealth({
                  ...wealth,
                  monthlyExpenses: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
            />
          </div>
        </div>
      </div>

      {/* Golden Financial Chart */}
      <div className="luxury-card rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Monthly Savings vs Shopping &amp; Expenses
        </h3>
        <DualMetricBarChart series={monthlySeries} />
      </div>

      {/* Savings Goals & Budget Allocations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
            Savings Goals
          </h3>
          <form onSubmit={handleAddGoal} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Goal Title (e.g., Roof Timber Fund)"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              className="sm:col-span-2 rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Target UGX"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
            <input
              type="number"
              min={0}
              placeholder="Initial Saved UGX"
              value={goalSaved}
              onChange={(e) => setGoalSaved(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
            <input
              type="date"
              value={goalDate}
              onChange={(e) => setGoalDate(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
            <input
              type="text"
              placeholder="Notes (optional)"
              value={goalNotes}
              onChange={(e) => setGoalNotes(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Savings Goal
            </button>
          </form>

          <div className="space-y-3 pt-2">
            {wealth.savingsGoals.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No savings goals created yet.</p>
            ) : (
              wealth.savingsGoals.map((g) => {
                const pct = Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100));
                return (
                  <div key={g.id} className="rounded-xl bg-black/50 border border-[var(--border-subtle)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">{g.title}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(g.id)}
                        className="text-[var(--text-muted)] hover:text-red-400 p-1"
                        aria-label={`Delete ${g.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className="text-[var(--accent-gold)]">{formatUGX(g.savedAmount)}</span>
                      <span className="text-[var(--text-muted)]">of {formatUGX(g.targetAmount)} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-black border border-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#1B5E20] via-[#D4AF37] to-[#FFD700]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-[var(--text-muted)]">Update Saved:</span>
                      <input
                        type="number"
                        min={0}
                        value={g.savedAmount}
                        onChange={(e) => handleUpdateGoalSaved(g.id, Number(e.target.value) || 0)}
                        className="w-36 rounded bg-black border border-[var(--border-subtle)] px-2 py-1 text-xs font-mono-num"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Category Budget Allocations */}
        <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
            Budget Allocations by Category
          </h3>
          <form onSubmit={handleAddAllocation} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={allocCatId}
              onChange={(e) => setAllocCatId(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={0}
              placeholder="Allocated UGX"
              value={allocAmount}
              onChange={(e) => setAllocAmount(e.target.value)}
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
            <button
              type="submit"
              className="py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold"
            >
              Set Budget
            </button>
          </form>

          <div className="space-y-3 pt-2">
            {wealth.budgetAllocations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No category budget allocations set yet.</p>
            ) : (
              wealth.budgetAllocations.map((alloc) => {
                const spentInCat = items
                  .filter((i) => i.categoryId === alloc.categoryId && i.bought)
                  .reduce((acc, i) => acc + (getItemLineTotal(i) ?? 0), 0);
                const pct =
                  alloc.allocatedAmount > 0
                    ? Math.min(100, Math.round((spentInCat / alloc.allocatedAmount) * 100))
                    : 0;
                return (
                  <div key={alloc.id} className="rounded-xl bg-black/50 border border-[var(--border-subtle)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {catMap.get(alloc.categoryId) ?? 'Category'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWealth({
                            ...wealth,
                            budgetAllocations: wealth.budgetAllocations.filter((b) => b.id !== alloc.id),
                          })
                        }
                        className="text-[var(--text-muted)] hover:text-red-400 p-1"
                        aria-label="Remove budget allocation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="text-[var(--emerald-text)]">Spent: {formatUGX(spentInCat)}</span>
                      <span className="text-[var(--accent-gold)]">Budget: {formatUGX(alloc.allocatedAmount)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-black border border-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#1B5E20] to-[#D4AF37]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
