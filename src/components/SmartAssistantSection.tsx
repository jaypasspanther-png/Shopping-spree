import React, { useMemo } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, FolderKanban, Sparkles, Target } from 'lucide-react';
import { AppData, SectionId, ShoppingItem } from '../types/empire';
import { formatReadableDate, formatUGX, todayISO } from '../utils/formatters';

interface SmartAssistantSectionProps {
  data: AppData;
  onNavigate: (sec: SectionId) => void;
  onEditItem: (item: ShoppingItem) => void;
}

export const SmartAssistantSection: React.FC<SmartAssistantSectionProps> = ({
  data,
  onNavigate,
  onEditItem,
}) => {
  const analysis = useMemo(() => {
    const unboughtHighPriority = data.items.filter(
      (i) => !i.bought && (i.priority === 'Essential' || i.priority === 'High')
    );

    const incompleteCategories = data.categories
      .map((c) => {
        const list = data.items.filter((i) => i.categoryId === c.id);
        const remaining = list.filter((i) => !i.bought).length;
        return { category: c, total: list.length, remaining };
      })
      .filter((c) => c.total > 0 && c.remaining > 0)
      .sort((a, b) => b.remaining - a.remaining);

    const unpricedItems = data.items.filter((i) => i.actualPrice === null);

    const unfinishedGoals = data.wealth.savingsGoals.filter(
      (g) => g.savedAmount < g.targetAmount
    );

    const today = todayISO();
    const upcomingPlans = data.calendarEvents
      .filter((e) => !e.completed && e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      unboughtHighPriority,
      incompleteCategories,
      unpricedItems,
      unfinishedGoals,
      upcomingPlans,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            JAY SMART ASSISTANT
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Optional rule-based local advisor reviewing your browser records — 100% private and offline.
          </p>
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Local Rules Engine · No external AI server calls
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* High-Priority Items */}
        <div className="luxury-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-bright)]" />
              <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
                Essential &amp; High-Priority Remaining ({analysis.unboughtHighPriority.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('shopping')}
              className="text-xs text-[var(--accent-bright)] hover:underline"
            >
              View All
            </button>
          </div>
          {analysis.unboughtHighPriority.length === 0 ? (
            <p className="text-xs text-[var(--emerald-text)] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              All Essential and High priority items are bought.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] max-h-60 overflow-y-auto pr-1">
              {analysis.unboughtHighPriority.slice(0, 10).map((it) => (
                <div key={it.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-medium text-[var(--text-primary)]">{it.name}</span>
                    <span className="text-[var(--text-muted)] ml-2">({it.priority})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditItem(it)}
                    className="text-[var(--accent-gold)] hover:underline shrink-0"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Incomplete Categories */}
        <div className="luxury-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[var(--accent-bright)]" />
              <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
                Categories With Incomplete Shopping ({analysis.incompleteCategories.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dream-house')}
              className="text-xs text-[var(--accent-bright)] hover:underline"
            >
              By Room
            </button>
          </div>
          {analysis.incompleteCategories.length === 0 ? (
            <p className="text-xs text-[var(--emerald-text)]">Every category is 100% completed.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {analysis.incompleteCategories.map((c) => (
                <div key={c.category.id} className="flex items-center justify-between text-xs py-1 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-primary)]">{c.category.name}</span>
                  <span className="font-mono-num text-[var(--accent-gold)]">
                    {c.remaining} / {c.total} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Items Without Prices */}
        <div className="luxury-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[var(--accent-bright)]" />
              <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
                Items Without Recorded Price ({analysis.unpricedItems.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('price-comparison')}
              className="text-xs text-[var(--accent-bright)] hover:underline"
            >
              Compare Quotes
            </button>
          </div>
          {analysis.unpricedItems.length === 0 ? (
            <p className="text-xs text-[var(--emerald-text)]">All items have prices recorded.</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] max-h-60 overflow-y-auto pr-1">
              {analysis.unpricedItems.slice(0, 12).map((it) => (
                <div key={it.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-primary)]">{it.name}</span>
                  <button
                    type="button"
                    onClick={() => onEditItem(it)}
                    className="text-[var(--accent-gold)] hover:underline"
                  >
                    Set Price
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Goals & Upcoming Calendar */}
        <div className="luxury-card rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--accent-bright)]" />
                <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
                  Unfinished Savings Goals ({analysis.unfinishedGoals.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('wealth-tracker')}
                className="text-xs text-[var(--accent-bright)] hover:underline"
              >
                Open Wealth
              </button>
            </div>
            {analysis.unfinishedGoals.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No unfinished savings goals right now.
              </p>
            ) : (
              analysis.unfinishedGoals.map((g) => (
                <div key={g.id} className="flex items-center justify-between text-xs py-1">
                  <span className="text-[var(--text-primary)]">{g.title}</span>
                  <span className="font-mono-num text-[var(--accent-gold)]">
                    {formatUGX(g.targetAmount - g.savedAmount)} left
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--accent-bright)]" />
                <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
                  Upcoming Planned Purchases ({analysis.upcomingPlans.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs text-[var(--accent-bright)] hover:underline"
              >
                Open Calendar
              </button>
            </div>
            {analysis.upcomingPlans.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No upcoming shopping dates planned yet.
              </p>
            ) : (
              analysis.upcomingPlans.slice(0, 5).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between text-xs py-1">
                  <span className="text-[var(--text-primary)]">{ev.title}</span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    {formatReadableDate(ev.date)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
