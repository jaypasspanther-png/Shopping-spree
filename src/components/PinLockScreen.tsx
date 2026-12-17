import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { hashPin } from '../utils/formatters';
import { NyatiBullEmblem } from './BullEmblem';

interface PinLockScreenProps {
  expectedHash: string;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ expectedHash, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = await hashPin(pin);
    if (h === expectedHash) {
      setError('');
      onUnlock();
    } else {
      setError('Incorrect PIN. Please try again.');
    }
  };

  return (
    <div className="min-h-screen marble-backdrop flex items-center justify-center p-4">
      <div className="luxury-card w-full max-w-sm rounded-2xl p-7 text-center space-y-5">
        <div className="flex justify-center">
          <NyatiBullEmblem className="w-16 h-16" />
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-xl font-bold gold-shimmer-text">
            JAY TECH INNOVATION
          </h1>
          <p className="font-display text-xs tracking-[0.22em] text-[var(--accent-gold)]">
            NYATI MOTORS VAULT
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-left">
          <label className="block text-xs text-[var(--text-secondary)]">
            Enter Local PIN to Unlock
          </label>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            className="w-full rounded-lg bg-black/80 border border-[var(--border-subtle)] px-4 py-3 text-center font-mono-num text-lg tracking-[0.35em] text-[var(--accent-bright)] focus:border-[var(--accent-bright)] focus:outline-none"
          />
          {error && <p className="text-xs text-red-400 text-center">{error}</p>}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold min-h-[44px]"
          >
            <Lock className="w-4 h-4" />
            Unlock Empire
          </button>
        </form>
      </div>
    </div>
  );
};
