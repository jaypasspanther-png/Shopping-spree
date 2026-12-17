import React from 'react';
import {
  Car,
  Home,
  LayoutGrid,
  Plus,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { AppTheme, SectionId } from '../types/empire';
import { NyatiBullEmblem } from './BullEmblem';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavBarProps {
  activeSection: SectionId;
  onNavigate: (sec: SectionId) => void;
  onOpenAddItem: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeSection,
  onNavigate,
  onOpenAddItem,
}) => {
  const navLinks: { id: SectionId; label: string }[] = [
    { id: 'empire', label: 'My Empire' },
    { id: 'shopping', label: 'Shopping' },
    { id: 'dream-house', label: 'Dream House' },
    { id: 'dream-garage', label: 'Garage' },
    { id: 'wealth-tracker', label: 'Wealth' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-black/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('empire')}
          className="font-display text-sm sm:text-base font-bold tracking-[0.14em] gold-shimmer-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)]"
        >
          JAY TECH INNOVATION
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
          {navLinks.map((link) => {
            const active = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  active
                    ? 'text-[var(--accent-bright)] border-[var(--accent-bright)]'
                    : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddItem}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] px-4 py-2 text-xs font-semibold text-black hover:brightness-110 transition-all whitespace-nowrap shrink-0 min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
      </div>
    </header>
  );
};

interface BrandShowcaseHeroProps {
  theme: AppTheme;
  onChangeTheme: (t: AppTheme) => void;
  hasPin: boolean;
  onLockNow: () => void;
  onOpenVault: () => void;
  onOpenAssistant: () => void;
}

export const BrandShowcaseHero: React.FC<BrandShowcaseHeroProps> = ({
  theme,
  onChangeTheme,
  hasPin,
  onLockNow,
  onOpenVault,
  onOpenAssistant,
}) => {
  const themes: { id: AppTheme; label: string }[] = [
    { id: 'classic-gold', label: 'Classic Gold' },
    { id: 'royal-black', label: 'Royal Black' },
    { id: 'diamond-luxury', label: 'Diamond Luxury' },
  ];

  return (
    <section className="luxury-card rounded-2xl p-5 sm:p-8 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 sm:gap-6">
          <div className="shrink-0">
            <NyatiBullEmblem className="w-16 h-16 sm:w-20 sm:h-20" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[0.08em] gold-shimmer-text leading-tight">
              JAY TECH INNOVATION
            </h1>
            <p className="font-display text-sm sm:text-base tracking-[0.28em] text-[var(--accent-gold)] font-semibold">
              NYATI MOTORS
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] tracking-wide pt-0.5">
              &ldquo;BUILDING MY EMPIRE, ONE DREAM AT A TIME.&rdquo;
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-lg bg-black/70 border border-[var(--border-subtle)]"
            role="group"
            aria-label="Select Theme"
          >
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTheme(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  theme === t.id
                    ? 'bg-[var(--accent-gold)] text-black font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenAssistant}
              className="px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-black/50 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Jay Smart Assistant
            </button>
            <button
              type="button"
              onClick={onOpenVault}
              className="px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-black/50 text-xs font-medium text-[var(--accent-gold)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Backup &amp; PIN
            </button>
            {hasPin && (
              <button
                type="button"
                onClick={onLockNow}
                className="px-3.5 py-2 rounded-lg border border-[var(--emerald-border)] bg-[var(--emerald-surface)] text-xs font-medium text-[var(--emerald-text)] hover:brightness-110 transition-all whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Lock Vault
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const MobileBottomNav: React.FC<{
  activeSection: SectionId;
  onNavigate: (sec: SectionId) => void;
  onOpenAddItem: () => void;
}> = ({ activeSection, onNavigate, onOpenAddItem }) => {
  const tabs: { id: SectionId; label: string; icon: React.ReactNode }[] = [
    { id: 'empire', label: 'Empire', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'shopping', label: 'Shopping', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'dream-house', label: 'House', icon: <Home className="w-5 h-5" /> },
    { id: 'dream-garage', label: 'Garage', icon: <Car className="w-5 h-5" /> },
    { id: 'wealth-tracker', label: 'Wealth', icon: <Wallet className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Floating Add Item Button */}
      <button
        type="button"
        onClick={onOpenAddItem}
        aria-label="Add Shopping Item"
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black font-semibold px-4 py-3.5 shadow-[0_8px_28px_rgba(212,175,55,0.45)] hover:brightness-110 active:scale-95 transition-transform min-h-[48px] min-w-[48px]"
      >
        <Plus className="w-5 h-5" />
        <span className="hidden sm:inline text-xs font-bold tracking-wide">Add Item</span>
      </button>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 min-h-16 pb-[env(safe-area-inset-bottom)] bg-black/95 backdrop-blur-md border-t border-[var(--border-subtle)] grid grid-cols-5 items-center px-1"
        aria-label="Mobile Navigation"
      >
        {tabs.map((tab) => {
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] rounded-lg transition-colors ${
                active ? 'text-[var(--accent-bright)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
