import { jsPDF } from 'jspdf';
import { createInitialAppData } from '../data/preloadedData';
import { AppData, ShoppingItem } from '../types/empire';
import { computeShoppingSummary, escapeCSV, formatReadableDate, formatUGX, getItemLineTotal, todayISO } from './formatters';

const STORAGE_KEY = 'jay_tech_innovation_empire_v1';
const IDB_NAME = 'jay_empire_media_db';
const IDB_STORE = 'media_blobs';
const IDB_VERSION = 1;

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAppData();
      saveAppData(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const defaults = createInitialAppData();

    // Merge safely so schema extensions never break existing saved data
    // Never duplicate preloaded items: if seededDefaults is true, keep user's items intact
    const merged: AppData = {
      ...defaults,
      ...parsed,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : defaults.categories,
      items: Array.isArray(parsed.items) ? parsed.items : defaults.items,
      rooms: Array.isArray(parsed.rooms) && parsed.rooms.length > 0 ? parsed.rooms : defaults.rooms,
      vehicles: Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0 ? parsed.vehicles : defaults.vehicles,
      wealth: {
        ...defaults.wealth,
        ...(parsed.wealth ?? {}),
        savingsGoals: Array.isArray(parsed.wealth?.savingsGoals) ? parsed.wealth.savingsGoals : [],
        budgetAllocations: Array.isArray(parsed.wealth?.budgetAllocations) ? parsed.wealth.budgetAllocations : [],
      },
      hustleEntries: Array.isArray(parsed.hustleEntries) ? parsed.hustleEntries : [],
      visionDreams: Array.isArray(parsed.visionDreams) ? parsed.visionDreams : [],
      visionCategories:
        Array.isArray(parsed.visionCategories) && parsed.visionCategories.length > 0
          ? parsed.visionCategories
          : defaults.visionCategories,
      calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
      priceComparisons: Array.isArray(parsed.priceComparisons) ? parsed.priceComparisons : [],
      unlockedAchievements: parsed.unlockedAchievements ?? {},
      security: {
        ...defaults.security,
        ...(parsed.security ?? {}),
      },
    };
    return merged;
  } catch {
    const fallback = createInitialAppData();
    saveAppData(fallback);
    return fallback;
  }
}

export function saveAppData(data: AppData): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to save to browser storage.',
    };
  }
}

export async function resetAllAppData(): Promise<AppData> {
  const fresh = createInitialAppData();
  saveAppData(fresh);
  await clearAllMedia();
  return fresh;
}

// IndexedDB Media Store for compressed photographs and receipts
function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaDataUrl(key: string, dataUrl: string): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful degradation if IndexedDB is restricted
  }
}

export async function getMediaDataUrl(key: string): Promise<string | null> {
  try {
    const db = await openMediaDB();
    const res = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as string) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function getAllMediaMap(): Promise<Record<string, string>> {
  try {
    const db = await openMediaDB();
    const map: Record<string, string> = {};
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          map[String(cursor.key)] = String(cursor.value);
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    return map;
  } catch {
    return {};
  }
}

export async function deleteMediaKey(key: string): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function clearAllMedia(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function compressImageFile(file: File, maxDim = 960, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// Backup JSON Export & Validation
export interface BackupEnvelope {
  app: 'JAY_TECH_INNOVATION_NYATI_MOTORS';
  exportedAt: string;
  data: AppData;
  media: Record<string, string>;
}

export async function exportJSONBackup(data: AppData): Promise<void> {
  const media = await getAllMediaMap();
  const payload: BackupEnvelope = {
    app: 'JAY_TECH_INNOVATION_NYATI_MOTORS',
    exportedAt: new Date().toISOString(),
    data,
    media,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `jay-tech-innovation-backup-${todayISO()}.json`);
}

export function validateBackupPayload(raw: unknown): { valid: boolean; error?: string; envelope?: BackupEnvelope } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must contain a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'JAY_TECH_INNOVATION_NYATI_MOTORS') {
    return { valid: false, error: 'Unrecognized backup signature. Please select a valid JAY TECH INNOVATION backup file.' };
  }
  if (!obj.data || typeof obj.data !== 'object') {
    return { valid: false, error: 'Backup file is missing application data.' };
  }
  const d = obj.data as Partial<AppData>;
  if (!Array.isArray(d.items) || !Array.isArray(d.categories)) {
    return { valid: false, error: 'Backup file is corrupted: missing shopping items or categories.' };
  }
  for (const item of d.items as Partial<ShoppingItem>[]) {
    if (!item || typeof item.id !== 'string' || typeof item.name !== 'string' || typeof item.categoryId !== 'string') {
      return { valid: false, error: 'Backup file contains invalid shopping item records.' };
    }
  }
  return {
    valid: true,
    envelope: obj as unknown as BackupEnvelope,
  };
}

export async function restoreBackupEnvelope(envelope: BackupEnvelope): Promise<AppData> {
  const defaults = createInitialAppData();
  const restored: AppData = {
    ...defaults,
    ...envelope.data,
    seededDefaults: true,
  };
  saveAppData(restored);
  await clearAllMedia();
  if (envelope.media && typeof envelope.media === 'object') {
    for (const [k, v] of Object.entries(envelope.media)) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        await saveMediaDataUrl(k, v);
      }
    }
  }
  return restored;
}

export function exportShoppingCSV(data: AppData): void {
  const catMap = new Map(data.categories.map((c) => [c.id, c.name]));
  const headers = [
    'S/N',
    'Item Name',
    'Category',
    'Quantity',
    'Unit Price (UGX)',
    'Total Price (UGX)',
    'Status',
    'Priority',
    'Brand Preference',
    'Purchase Location',
    'Purchase Date',
    'Warranty',
    'Notes',
  ];
  const rows = data.items.map((item, idx) => {
    const lineTotal = getItemLineTotal(item);
    return [
      idx + 1,
      item.name,
      catMap.get(item.categoryId) ?? 'Other',
      item.quantity,
      item.actualPrice === null ? 'Not Set' : item.actualPrice,
      lineTotal === null ? 'Not Set' : lineTotal,
      item.bought ? 'BOUGHT' : 'Not Bought',
      item.priority,
      item.brandPreference,
      item.purchaseLocation,
      item.purchaseDate,
      item.warrantyInfo,
      item.notes,
    ].map(escapeCSV);
  });

  const csvContent = [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `jay-empire-shopping-report-${todayISO()}.csv`);
}

export function exportFinancialPDF(data: AppData): void {
  const summary = computeShoppingSummary(data.items);
  const catMap = new Map(data.categories.map((c) => [c.id, c.name]));
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  doc.setFillColor(12, 12, 12);
  doc.rect(0, 0, 595, 92, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text('JAY TECH INNOVATION', 40, 40);
  doc.setFontSize(10);
  doc.setTextColor(235, 225, 195);
  doc.text('NYATI MOTORS  |  BUILDING MY EMPIRE, ONE DREAM AT A TIME.', 40, 58);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Financial & Shopping Report  •  Generated ${formatReadableDate(todayISO())}`, 40, 74);

  let y = 120;
  doc.setTextColor(20, 20, 20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Executive Financial Summary', 40, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = [
    `Total Shopping Items: ${summary.totalItems} (${summary.boughtItemsCount} Bought / ${summary.unboughtItemsCount} Remaining)`,
    `Overall Completion: ${summary.completionPercentage}%`,
    `Total Recorded Shopping Cost: ${formatUGX(summary.totalRecordedCost)}${summary.hasMissingPrices ? ` (Incomplete: ${summary.unpricedItemsCount} items have Not Set price)` : ''}`,
    `Total Amount Spent (Bought Items): ${formatUGX(summary.amountSpent)}`,
    `Recorded Cost of Unbought Items: ${formatUGX(summary.unboughtRecordedCost)}`,
    `Total Money Saved: ${formatUGX(data.wealth.totalMoneySaved)}`,
    `Monthly Savings Target: ${formatUGX(data.wealth.monthlySavingsTarget)}  |  Monthly Expenses: ${formatUGX(data.wealth.monthlyExpenses)}`,
  ];
  for (const line of summaryLines) {
    doc.text(line, 40, y);
    y += 15;
  }

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Shopping Ledger Breakdown', 40, y);
  y += 16;

  doc.setFontSize(8.5);
  doc.setFillColor(240, 235, 220);
  doc.rect(40, y - 11, 515, 16, 'F');
  doc.text('#', 44, y);
  doc.text('Item Name', 68, y);
  doc.text('Category', 225, y);
  doc.text('Qty', 330, y);
  doc.text('Total (UGX)', 365, y);
  doc.text('Status', 485, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  data.items.forEach((item, idx) => {
    if (y > 780) {
      doc.addPage();
      y = 48;
    }
    const lineTotal = getItemLineTotal(item);
    doc.text(String(idx + 1), 44, y);
    doc.text(item.name.slice(0, 28), 68, y);
    doc.text((catMap.get(item.categoryId) ?? 'Other').slice(0, 18), 225, y);
    doc.text(String(item.quantity), 332, y);
    doc.text(lineTotal === null ? 'Not Set' : formatUGX(lineTotal), 365, y);
    doc.text(item.bought ? 'BOUGHT' : 'Pending', 485, y);
    y += 14;
  });

  doc.save(`jay-empire-financial-report-${todayISO()}.pdf`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
