import { ShoppingItem, ShoppingSummary } from '../types/empire';

export function formatUGX(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Not Set';
  }
  return `UGX ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatCompactUGX(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `UGX ${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `UGX ${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `UGX ${Math.round(amount).toLocaleString('en-US')}`;
}

export function getItemLineTotal(item: Pick<ShoppingItem, 'quantity' | 'actualPrice'>): number | null {
  if (item.actualPrice === null || item.actualPrice === undefined || Number.isNaN(item.actualPrice)) {
    return null;
  }
  const qty = Math.max(1, Number(item.quantity) || 1);
  return qty * item.actualPrice;
}

export function computeShoppingSummary(items: ShoppingItem[]): ShoppingSummary {
  const totalItems = items.length;
  let boughtItemsCount = 0;
  let unboughtItemsCount = 0;
  let pricedItemsCount = 0;
  let unpricedItemsCount = 0;
  let totalRecordedCost = 0;
  let amountSpent = 0;
  let unboughtRecordedCost = 0;

  for (const item of items) {
    if (item.bought) {
      boughtItemsCount += 1;
    } else {
      unboughtItemsCount += 1;
    }

    const lineTotal = getItemLineTotal(item);
    if (lineTotal !== null) {
      pricedItemsCount += 1;
      totalRecordedCost += lineTotal;
      if (item.bought) {
        amountSpent += lineTotal;
      } else {
        unboughtRecordedCost += lineTotal;
      }
    } else {
      unpricedItemsCount += 1;
    }
  }

  const completionPercentage =
    totalItems === 0 ? 0 : Math.round((boughtItemsCount / totalItems) * 100);

  return {
    totalItems,
    boughtItemsCount,
    unboughtItemsCount,
    pricedItemsCount,
    unpricedItemsCount,
    totalRecordedCost,
    amountSpent,
    unboughtRecordedCost,
    completionPercentage,
    hasMissingPrices: unpricedItemsCount > 0,
  };
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function escapeCSV(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function hashPin(pin: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`nyati_pin_salt_${pin}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for environments without SubtleCrypto
  let h = 2166136261;
  const input = `nyati_pin_salt_${pin}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback_${(h >>> 0).toString(16)}`;
}

export function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
