import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PriceComparisonEntry } from '../types/empire';
import { formatReadableDate, formatUGX, todayISO, uid } from '../utils/formatters';

interface PriceComparisonSectionProps {
  entries: PriceComparisonEntry[];
  onAddEntry: (entry: PriceComparisonEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export const PriceComparisonSection: React.FC<PriceComparisonSectionProps> = ({
  entries,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [productName, setProductName] = useState('');
  const [shopName, setShopName] = useState('');
  const [location, setLocation] = useState('');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [dateChecked, setDateChecked] = useState(todayISO());
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(quotedPrice);
    if (!productName.trim() || !shopName.trim() || Number.isNaN(price) || price < 0) return;
    onAddEntry({
      id: uid('quote'),
      productName: productName.trim(),
      shopName: shopName.trim(),
      location: location.trim(),
      quotedPrice: price,
      dateChecked: dateChecked || todayISO(),
      notes: notes.trim(),
    });
    setShopName('');
    setLocation('');
    setQuotedPrice('');
    setNotes('');
  };

  const grouped = useMemo(() => {
    const map = new Map<string, PriceComparisonEntry[]>();
    for (const entry of entries) {
      const key = entry.productName.trim().toLowerCase();
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return Array.from(map.values()).map((group) => {
      const sorted = [...group].sort((a, b) => a.quotedPrice - b.quotedPrice);
      return {
        productTitle: sorted[0].productName,
        lowestPrice: sorted[0].quotedPrice,
        quotes: sorted,
      };
    });
  }, [entries]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
          MY PRICE COMPARISON
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Compare manually collected shop quotes and automatically highlight the lowest recorded UGX price.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Record Shop Quote
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g., Solar Panel 450W"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Shop Name *</label>
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g., Kampala Solar Hub"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Nasser Road / Ntinda"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Quoted Price (UGX) *</label>
            <input
              type="number"
              required
              min={0}
              value={quotedPrice}
              onChange={(e) => setQuotedPrice(e.target.value)}
              placeholder="Enter actual quote"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Date Checked</label>
            <input
              type="date"
              value={dateChecked}
              onChange={(e) => setDateChecked(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Warranty, delivery, discount..."
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Save Quote
          </button>
        </div>
      </form>

      {grouped.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          No shop price comparisons recorded yet. Enter quotes from multiple shops for the same product to highlight the best deal.
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={group.productTitle} className="luxury-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
                  {group.productTitle}
                </h3>
                <span className="font-mono-num text-xs font-semibold text-[var(--emerald-text)]">
                  Lowest Quote: {formatUGX(group.lowestPrice)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.quotes.map((q) => {
                  const isLowest = q.quotedPrice === group.lowestPrice;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-3.5 space-y-2 ${
                        isLowest
                          ? 'bg-[#1B5E20]/30 border-[#D4AF37]'
                          : 'bg-black/50 border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            {q.shopName}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {q.location || 'Location not specified'} · {formatReadableDate(q.dateChecked)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(q.id)}
                          className="p-1 text-[var(--text-muted)] hover:text-red-400"
                          aria-label="Delete quote"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-base font-bold text-[var(--accent-bright)]">
                          {formatUGX(q.quotedPrice)}
                        </span>
                        {isLowest && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1B5E20] text-[#FFD700] border border-[#D4AF37]">
                            LOWEST PRICE
                          </span>
                        )}
                      </div>
                      {q.notes && <p className="text-xs text-[var(--text-secondary)]">{q.notes}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
