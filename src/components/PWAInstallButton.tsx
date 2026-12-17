import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[#14120c] px-3.5 py-2 text-xs font-medium text-[var(--accent-bright)] hover:bg-[#1f1b10] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Download className="w-4 h-4" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-black/50 px-3.5 py-2 text-xs font-medium text-[var(--accent-gold)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Smartphone className="w-4 h-4" />
        Add to Home Screen
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="luxury-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
                Install JAY EMPIRE App
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                <br />
                2. Scroll down and select <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <div className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                <p>
                  <strong className="text-[var(--accent-gold)]">Chrome / Edge:</strong> Open the browser menu (<strong>⋮</strong>) and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
                <p>
                  <strong className="text-[var(--accent-gold)]">Opera:</strong> Tap the Opera menu and select <strong>Home screen</strong> / <strong>Install</strong>.
                </p>
                <p>
                  <strong className="text-[var(--accent-gold)]">Safari (Mac/iPhone):</strong> Tap <strong>Share</strong> and choose <strong>Add to Dock</strong> or <strong>Add to Home Screen</strong>.
                </p>
                <p>
                  <strong className="text-[var(--accent-gold)]">Firefox Mobile:</strong> Open the menu (<strong>⋮</strong>) and tap <strong>Install</strong> / <strong>Add to Home screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-lg bg-[var(--accent-gold)] text-black font-semibold text-sm hover:bg-[var(--accent-bright)] transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
