import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { AppData } from '../types/empire';
import { hashPin } from '../utils/formatters';
import {
  BackupEnvelope,
  exportFinancialPDF,
  exportJSONBackup,
  exportShoppingCSV,
  resetAllAppData,
  restoreBackupEnvelope,
  validateBackupPayload,
} from '../utils/storage';

interface DataVaultSectionProps {
  data: AppData;
  onReplaceAllData: (next: AppData) => void;
  onUpdatePinHash: (pinHash: string | null) => void;
  onLockNow: () => void;
}

export const DataVaultSection: React.FC<DataVaultSectionProps> = ({
  data,
  onReplaceAllData,
  onUpdatePinHash,
  onLockNow,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupEnvelope | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  const handleExportJSON = async () => {
    await exportJSONBackup(data);
    setStatusMsg({ type: 'ok', text: 'Full JSON backup downloaded (including compressed photos).' });
  };

  const handleSelectBackupFile = async (file: File | undefined) => {
    if (!file) return;
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validateBackupPayload(parsed);
      if (!validation.valid || !validation.envelope) {
        setStatusMsg({ type: 'err', text: validation.error ?? 'Invalid backup file.' });
        return;
      }
      setPendingBackup(validation.envelope);
    } catch {
      setStatusMsg({ type: 'err', text: 'Could not parse JSON backup file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingBackup) return;
    const restored = await restoreBackupEnvelope(pendingBackup);
    onReplaceAllData(restored);
    setPendingBackup(null);
    setStatusMsg({ type: 'ok', text: 'Backup restored successfully!' });
  };

  const handleConfirmReset = async () => {
    const fresh = await resetAllAppData();
    onReplaceAllData(fresh);
    setConfirmReset(false);
    setStatusMsg({ type: 'ok', text: 'All saved data has been reset to factory preloaded defaults.' });
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length < 4) {
      setStatusMsg({ type: 'err', text: 'PIN must be at least 4 digits/characters.' });
      return;
    }
    if (pinInput !== pinConfirm) {
      setStatusMsg({ type: 'err', text: 'PIN confirmation does not match.' });
      return;
    }
    const hashed = await hashPin(pinInput);
    onUpdatePinHash(hashed);
    setPinInput('');
    setPinConfirm('');
    setStatusMsg({ type: 'ok', text: 'Local PIN lock enabled on this browser.' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
          DATA VAULT, BACKUP &amp; PRIVACY
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Zero login required. Everything stays private inside your browser&apos;s localStorage &amp; IndexedDB.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`luxury-card rounded-xl px-4 py-3 text-xs sm:text-sm ${
            statusMsg.type === 'ok'
              ? 'border-[var(--emerald-border)] text-[var(--emerald-text)]'
              : 'border-red-500/60 text-red-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Browser Storage Notice */}
      <div className="luxury-card rounded-2xl p-5 flex items-start gap-3 border-[var(--border-strong)]">
        <AlertTriangle className="w-5 h-5 text-[var(--accent-bright)] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <strong className="text-[var(--text-primary)]">Important Browser Storage Notice:</strong>{' '}
          All your shopping items, custom categories, prices, savings records, and photos are stored locally in your browser (localStorage &amp; IndexedDB) and are never uploaded to external servers. Clearing browser site data will remove locally saved information, so export a JSON backup regularly.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Backups & Exports */}
        <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
            Backup &amp; Export Controls
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              Export JSON Backup
            </button>

            <label className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[var(--border-strong)] bg-black/60 text-[var(--accent-bright)] text-xs font-semibold cursor-pointer hover:bg-black min-h-[44px]">
              <Upload className="w-4 h-4" />
              Import JSON Backup
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => handleSelectBackupFile(e.target.files?.[0])}
              />
            </label>

            <button
              type="button"
              onClick={() => exportShoppingCSV(data)}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[var(--border-subtle)] bg-black/60 text-[var(--text-primary)] text-xs font-semibold hover:border-[var(--border-strong)] min-h-[44px]"
            >
              <Download className="w-4 h-4 text-[var(--accent-gold)]" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => exportFinancialPDF(data)}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[var(--border-subtle)] bg-black/60 text-[var(--text-primary)] text-xs font-semibold hover:border-[var(--border-strong)] min-h-[44px]"
            >
              <FileText className="w-4 h-4 text-[var(--accent-gold)]" />
              Export PDF
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/40 text-red-400 text-xs font-semibold hover:bg-red-950/30 min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Data to Defaults
            </button>
          </div>
        </div>

        {/* Local PIN Lock */}
        <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[var(--accent-bright)]" />
            <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
              Optional Local PIN Lock
            </h3>
          </div>

          <div className="rounded-xl bg-black/50 border border-[var(--border-subtle)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <span>
              Privacy Note: A basic local PIN helps deter casual shoulder-surfing on this device, but does not provide strong cryptographic encryption or cloud security.
            </span>
          </div>

          {data.security.pinHash ? (
            <div className="space-y-3">
              <p className="text-xs text-[var(--emerald-text)]">
                Local PIN lock is currently active.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onLockNow}
                  className="px-4 py-2.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold min-h-[40px]"
                >
                  Lock Screen Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePinHash(null);
                    setStatusMsg({ type: 'ok', text: 'Local PIN lock removed.' });
                  }}
                  className="px-4 py-2.5 rounded-lg border border-red-500/40 text-red-400 text-xs font-semibold min-h-[40px]"
                >
                  Disable PIN Lock
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSetPin} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Enter PIN (min 4 chars)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Confirm PIN"
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value)}
                  className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold min-h-[40px]"
              >
                Enable Local PIN
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Import Confirmation Dialog */}
      {pendingBackup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="luxury-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
              Confirm Backup Restore
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Importing this backup ({pendingBackup.data.items.length} shopping items, exported{' '}
              {new Date(pendingBackup.exportedAt).toLocaleDateString()}) will replace your currently saved browser data. Continue?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-4 py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold"
              >
                Replace &amp; Restore
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Dialog */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="luxury-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-red-400">
              Warning: Reset All Data
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              This will permanently erase all custom items, entered prices, savings records, hustle entries, calendar plans, and uploaded photos in this browser, restoring the original empty-price preloaded list. Export a JSON backup first if you want to keep your records.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
