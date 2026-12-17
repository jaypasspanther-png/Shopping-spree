import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { HustleEntry, SavingsGoal } from '../types/empire';
import { currentMonthISO, formatReadableDate, formatUGX, todayISO, uid } from '../utils/formatters';

interface HustleJournalSectionProps {
  entries: HustleEntry[];
  savingsGoals: SavingsGoal[];
  onAddEntry: (entry: HustleEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const MANTRAS = [
  'EVERY SHILLING BUILDS THE DREAM.',
  'SMALL STEPS. BIG EMPIRE.',
  'SUCCESS IS BUILT DAILY.',
];

export const HustleJournalSection: React.FC<HustleJournalSectionProps> = ({
  entries,
  savingsGoals,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [date, setDate] = useState(todayISO());
  const [activity, setActivity] = useState('');
  const [amountEarned, setAmountEarned] = useState('');
  const [amountSaved, setAmountSaved] = useState('');
  const [amountSpent, setAmountSpent] = useState('');
  const [notes, setNotes] = useState('');

  const today = todayISO();
  const month = currentMonthISO();

  const stats = useMemo(() => {
    let dailySavings = 0;
    let monthlySavings = 0;
    let totalEarnings = 0;
    let totalSaved = 0;

    for (const e of entries) {
      totalEarnings += e.amountEarned;
      totalSaved += e.amountSaved;
      if (e.date === today) dailySavings += e.amountSaved;
      if (e.date.startsWith(month)) monthlySavings += e.amountSaved;
    }

    const totalGoalTarget = savingsGoals.reduce((a, g) => a + g.targetAmount, 0);
    const totalGoalSaved = savingsGoals.reduce((a, g) => a + g.savedAmount, 0);
    const goalProgress =
      totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

    return { dailySavings, monthlySavings, totalEarnings, totalSaved, goalProgress };
  }, [entries, savingsGoals, today, month]);

  const activeMantra = MANTRAS[entries.length % MANTRAS.length];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    onAddEntry({
      id: uid('hustle'),
      date: date || todayISO(),
      activity: activity.trim(),
      amountEarned: Math.max(0, Number(amountEarned) || 0),
      amountSaved: Math.max(0, Number(amountSaved) || 0),
      amountSpent: Math.max(0, Number(amountSpent) || 0),
      notes: notes.trim(),
    });
    setActivity('');
    setAmountEarned('');
    setAmountSaved('');
    setAmountSpent('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY HUSTLE JOURNAL
          </h2>
          <p className="text-sm text-[var(--accent-gold)] font-medium tracking-wide">
            &ldquo;{activeMantra}&rdquo;
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Today&apos;s Savings</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--accent-bright)]">
            {formatUGX(stats.dailySavings)}
          </div>
        </div>
        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">This Month&apos;s Savings</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--accent-gold)]">
            {formatUGX(stats.monthlySavings)}
          </div>
        </div>
        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Total Recorded Earnings</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--emerald-text)]">
            {formatUGX(stats.totalEarnings)}
          </div>
        </div>
        <div className="luxury-card rounded-2xl p-5 space-y-1">
          <span className="text-xs text-[var(--text-muted)]">Savings Goal Progress</span>
          <div className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
            {stats.goalProgress}%
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Log Daily Empire Hustle
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Activity *</label>
            <input
              type="text"
              required
              placeholder="e.g., Client delivery, Nyati spare parts sale"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Earned (UGX)</label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={amountEarned}
              onChange={(e) => setAmountEarned(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Saved (UGX)</label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={amountSaved}
              onChange={(e) => setAmountSaved(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Spent (UGX)</label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={amountSpent}
              onChange={(e) => setAmountSpent(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Notes</label>
            <input
              type="text"
              placeholder="Lessons learned or next move..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              Record Entry
            </button>
          </div>
        </div>
      </form>

      <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Recorded Hustle Log ({entries.length})
        </h3>
        {entries.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4">
            No journal entries yet. Record your first daily win above — SMALL STEPS. BIG EMPIRE.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {entries.map((entry) => (
              <div key={entry.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono-num">
                    <span>{formatReadableDate(entry.date)}</span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{entry.activity}</div>
                  {entry.notes && <p className="text-xs text-[var(--text-secondary)]">{entry.notes}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-xs font-mono-num space-x-3">
                    <span className="text-[var(--emerald-text)]">+{formatUGX(entry.amountEarned)} earned</span>
                    <span className="text-[var(--accent-bright)]">{formatUGX(entry.amountSaved)} saved</span>
                    <span className="text-[var(--text-muted)]">{formatUGX(entry.amountSpent)} spent</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-2 text-[var(--text-muted)] hover:text-red-400"
                    aria-label="Delete journal entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
