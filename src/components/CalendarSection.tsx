import React, { useMemo, useState } from 'react';
import { Bell, Check, ChevronLeft, ChevronRight, Edit2, Plus, Trash2 } from 'lucide-react';
import { CalendarEvent, CategoryDef } from '../types/empire';
import { formatReadableDate, formatUGX, todayISO, uid } from '../utils/formatters';

interface CalendarSectionProps {
  events: CalendarEvent[];
  categories: CategoryDef[];
  onSaveEvent: (ev: CalendarEvent, isNew: boolean) => void;
  onDeleteEvent: (id: string) => void;
}

export const CalendarSection: React.FC<CalendarSectionProps> = ({
  events,
  categories,
  onSaveEvent,
  onDeleteEvent,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO());

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name ?? 'General');
  const [estimatedAmount, setEstimatedAmount] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [notes, setNotes] = useState('');
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [events]);

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((e) => !e.completed)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  );

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const existing = editingId ? events.find((ev) => ev.id === editingId) : null;
    const payload: CalendarEvent = {
      id: existing?.id ?? uid('cal'),
      date: selectedDate,
      title: title.trim(),
      category,
      estimatedAmount: estimatedAmount.trim() === '' ? null : Math.max(0, Number(estimatedAmount) || 0),
      completed: existing?.completed ?? false,
      reminderEnabled,
      notes: notes.trim(),
    };
    onSaveEvent(payload, !existing);
    if (reminderEnabled && notifStatus === 'granted' && selectedDate === todayISO()) {
      new Notification('JAY TECH INNOVATION Reminder', {
        body: `${payload.title} planned for today.`,
      });
    }
    setEditingId(null);
    setTitle('');
    setEstimatedAmount('');
    setNotes('');
  };

  const startEdit = (ev: CalendarEvent) => {
    setEditingId(ev.id);
    setSelectedDate(ev.date);
    setTitle(ev.title);
    setCategory(ev.category);
    setEstimatedAmount(ev.estimatedAmount === null ? '' : String(ev.estimatedAmount));
    setReminderEnabled(ev.reminderEnabled);
    setNotes(ev.notes);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY SHOPPING CALENDAR
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Plan purchase dates, track upcoming shopping trips, and log completed acquisitions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRequestNotifications}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-black/60 text-xs text-[var(--accent-gold)] min-h-[40px] self-start sm:self-auto"
        >
          <Bell className="w-4 h-4" />
          {notifStatus === 'granted'
            ? 'Browser Reminders Enabled'
            : notifStatus === 'denied'
            ? 'In-App Reminders Only'
            : 'Enable Browser Reminders'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-7 luxury-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
              {monthNames[viewMonth]} {viewYear}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-bright)]"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-bright)]"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--text-muted)]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-12 sm:h-14" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayEvents = eventsByDate.get(iso) ?? [];
              const isSelected = selectedDate === iso;
              const isToday = iso === todayISO();

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center relative transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-gold)] text-black border-[#FFD700] font-bold'
                      : isToday
                      ? 'border-[var(--accent-gold)] bg-black/70 text-[var(--accent-bright)]'
                      : 'border-[var(--border-subtle)] bg-black/40 text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="font-mono-num text-xs sm:text-sm">{dayNum}</span>
                  {dayEvents.length > 0 && (
                    <span
                      className={`text-[9px] font-mono-num ${
                        isSelected ? 'text-black' : 'text-[var(--accent-bright)]'
                      }`}
                    >
                      {dayEvents.length} plan
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Add / Edit Activity for Selected Date */}
        <div className="lg:col-span-5 luxury-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
              {editingId ? 'Edit Planned Activity' : `Plan Activity for ${formatReadableDate(selectedDate)}`}
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Activity / Item to purchase..."
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                value={estimatedAmount}
                onChange={(e) => setEstimatedAmount(e.target.value)}
                placeholder="Budget UGX (opt)"
                className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-xs font-mono-num"
              />
            </div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Shop location or notes..."
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              Keep active in-app reminder
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Add to Calendar'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setEstimatedAmount('');
                    setNotes('');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <h4 className="text-xs font-semibold text-[var(--text-muted)]">
              Planned on {formatReadableDate(selectedDate)} ({selectedDayEvents.length})
            </h4>
            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No activities scheduled for this date.</p>
            ) : (
              selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                    ev.completed
                      ? 'bg-[#1B5E20]/25 border-[#D4AF37]/50'
                      : 'bg-black/50 border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {ev.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] font-mono-num">
                      {ev.category}
                      {ev.estimatedAmount !== null ? ` · ${formatUGX(ev.estimatedAmount)}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSaveEvent({ ...ev, completed: !ev.completed }, false)}
                      className={`p-1.5 rounded border ${
                        ev.completed
                          ? 'bg-[#1B5E20] text-[#FFD700] border-[#D4AF37]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                      aria-label="Toggle completed"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-bright)]"
                      aria-label="Edit event"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      aria-label="Delete event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Planned Purchases */}
      <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Upcoming Shopping Schedule ({upcomingEvents.length})
        </h3>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No upcoming shopping activities scheduled.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingEvents.map((ev) => (
              <div key={ev.id} className="rounded-xl bg-black/50 border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono-num text-[11px] text-[var(--accent-bright)]">
                    {formatReadableDate(ev.date)}
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{ev.title}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {ev.category}
                    {ev.estimatedAmount !== null ? ` · ${formatUGX(ev.estimatedAmount)}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveEvent({ ...ev, completed: true }, false)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--accent-gold)] hover:border-[var(--border-strong)] shrink-0"
                >
                  Done
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
