/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, WifiOff } from 'lucide-react';
import { ACHIEVEMENT_DEFINITIONS } from './data/preloadedData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  AppData,
  AppTheme,
  CalendarEvent,
  DreamVehicle,
  HustleEntry,
  PriceComparisonEntry,
  SectionId,
  ShoppingItem,
  VisionDream,
  WealthState,
} from './types/empire';
import { evaluateUnlockedAchievements } from './utils/achievements';
import { todayISO, uid } from './utils/formatters';
import { loadAppData, saveAppData } from './utils/storage';

import { AchievementsSection } from './components/AchievementsSection';
import { CalendarSection } from './components/CalendarSection';
import { DataVaultSection } from './components/DataVaultSection';
import { DreamGarageSection } from './components/DreamGarageSection';
import { DreamHouseSection } from './components/DreamHouseSection';
import { BrandShowcaseHero, MobileBottomNav, TopNavBar } from './components/EmpireHeader';
import { EmpireHome } from './components/EmpireHome';
import { FinancialReportsSection } from './components/FinancialReportsSection';
import { HustleJournalSection } from './components/HustleJournalSection';
import { ItemModal } from './components/ItemModal';
import { PinLockScreen } from './components/PinLockScreen';
import { PriceComparisonSection } from './components/PriceComparisonSection';
import { ShoppingSection } from './components/ShoppingSection';
import { SmartAssistantSection } from './components/SmartAssistantSection';
import { VisionBoardSection } from './components/VisionBoardSection';
import { WealthTrackerSection } from './components/WealthTrackerSection';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeSection, setActiveSection] = useState<SectionId>('empire');
  const [isLocked, setIsLocked] = useState<boolean>(() => Boolean(loadAppData().security.pinHash));
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);
  const [deletedBuffer, setDeletedBuffer] = useState<ShoppingItem | null>(null);
  const [mediaVersion, setMediaVersion] = useState(0);
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  const isOnline = useOnlineStatus();

  // Apply theme attribute to root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.theme);
  }, [data.theme]);

  const triggerCelebration = useCallback((msg: string) => {
    setCelebrationMsg(msg);
  }, []);

  useEffect(() => {
    if (!celebrationMsg) return;
    const t = setTimeout(() => setCelebrationMsg(null), 3200);
    return () => clearTimeout(t);
  }, [celebrationMsg]);

  const commitData = useCallback(
    (updater: (prev: AppData) => AppData) => {
      setData((prev) => {
        const draft = updater(prev);
        const { updatedMap, newlyUnlockedIds } = evaluateUnlockedAchievements(draft);
        const finalState: AppData = {
          ...draft,
          unlockedAchievements: updatedMap,
        };
        saveAppData(finalState);
        if (newlyUnlockedIds.length > 0) {
          const badge = ACHIEVEMENT_DEFINITIONS.find((b) => b.id === newlyUnlockedIds[0]);
          if (badge) {
            setTimeout(() => {
              triggerCelebration(`Achievement Unlocked: ${badge.title}`);
            }, 60);
          }
        }
        return finalState;
      });
    },
    [triggerCelebration]
  );

  const handleNavigate = (sec: SectionId) => {
    setActiveSection(sec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Shopping Handlers
  const handleSaveItem = (item: ShoppingItem, isNew: boolean) => {
    commitData((prev) => ({
      ...prev,
      items: isNew
        ? [item, ...prev.items]
        : prev.items.map((it) => (it.id === item.id ? item : it)),
    }));
    setMediaVersion((v) => v + 1);
  };

  const handleToggleBought = (id: string) => {
    let boughtNowName: string | null = null;
    commitData((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== id) return it;
        const nextBought = !it.bought;
        if (nextBought) boughtNowName = it.name;
        return {
          ...it,
          bought: nextBought,
          purchaseDate: nextBought ? it.purchaseDate || todayISO() : it.purchaseDate,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    if (boughtNowName) {
      triggerCelebration(`BOUGHT: ${boughtNowName} — Building Dreams, One Purchase at a Time!`);
    }
  };

  const handleUpdatePrice = (id: string, price: number | null) => {
    commitData((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === id ? { ...it, actualPrice: price, updatedAt: new Date().toISOString() } : it
      ),
    }));
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    commitData((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === id ? { ...it, quantity: qty, updatedAt: new Date().toISOString() } : it
      ),
    }));
  };

  const handleDeleteItem = (item: ShoppingItem) => {
    setDeletedBuffer(item);
    commitData((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== item.id),
    }));
  };

  const handleUndoDelete = () => {
    if (!deletedBuffer) return;
    const restored = deletedBuffer;
    setDeletedBuffer(null);
    commitData((prev) => ({
      ...prev,
      items: [restored, ...prev.items],
    }));
  };

  // Categories
  const handleCreateCategory = (name: string) => {
    const newCat = { id: uid('cat'), name, icon: 'Sparkles', isCustom: true };
    commitData((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    return newCat;
  };

  const handleRenameCategory = (id: string, name: string) => {
    commitData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, name } : c)),
    }));
  };

  const handleDeleteCategory = (id: string) => {
    commitData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      items: prev.items.map((it) => (it.categoryId === id ? { ...it, categoryId: 'cat-other' } : it)),
    }));
  };

  // Rooms
  const handleAddRoom = (name: string, description: string) => {
    commitData((prev) => ({
      ...prev,
      rooms: [...prev.rooms, { id: uid('room'), name, description, isCustom: true }],
    }));
  };

  const handleDeleteRoom = (roomId: string) => {
    commitData((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
      items: prev.items.map((it) => (it.houseRoomId === roomId ? { ...it, houseRoomId: undefined } : it)),
    }));
  };

  // Vehicles
  const handleSaveVehicle = (vehicle: DreamVehicle, isNew: boolean) => {
    commitData((prev) => ({
      ...prev,
      vehicles: isNew
        ? [...prev.vehicles, vehicle]
        : prev.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v)),
    }));
    if (vehicle.purchased) {
      triggerCelebration(`NYATI GARAGE: ${vehicle.name} Acquired!`);
    }
  };

  const handleDeleteVehicle = (id: string) => {
    commitData((prev) => ({
      ...prev,
      vehicles: prev.vehicles.filter((v) => v.id !== id),
    }));
  };

  // Wealth
  const handleUpdateWealth = (wealth: WealthState) => {
    commitData((prev) => ({ ...prev, wealth }));
  };

  // Hustle Journal
  const handleAddHustle = (entry: HustleEntry) => {
    commitData((prev) => ({
      ...prev,
      hustleEntries: [entry, ...prev.hustleEntries],
    }));
  };

  const handleDeleteHustle = (id: string) => {
    commitData((prev) => ({
      ...prev,
      hustleEntries: prev.hustleEntries.filter((e) => e.id !== id),
    }));
  };

  // Vision Board
  const handleAddDream = (dream: VisionDream) => {
    commitData((prev) => ({
      ...prev,
      visionDreams: [dream, ...prev.visionDreams],
    }));
  };

  const handleToggleDreamAchieved = (id: string) => {
    commitData((prev) => ({
      ...prev,
      visionDreams: prev.visionDreams.map((d) =>
        d.id === id ? { ...d, achieved: !d.achieved } : d
      ),
    }));
  };

  const handleDeleteDream = (id: string) => {
    commitData((prev) => ({
      ...prev,
      visionDreams: prev.visionDreams.filter((d) => d.id !== id),
    }));
  };

  const handleAddVisionCat = (cat: string) => {
    commitData((prev) => ({
      ...prev,
      visionCategories: prev.visionCategories.includes(cat)
        ? prev.visionCategories
        : [...prev.visionCategories, cat],
    }));
  };

  // Calendar
  const handleSaveCalendarEvent = (ev: CalendarEvent, isNew: boolean) => {
    commitData((prev) => ({
      ...prev,
      calendarEvents: isNew
        ? [...prev.calendarEvents, ev]
        : prev.calendarEvents.map((e) => (e.id === ev.id ? ev : e)),
    }));
  };

  const handleDeleteCalendarEvent = (id: string) => {
    commitData((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));
  };

  // Price Comparison
  const handleAddQuote = (entry: PriceComparisonEntry) => {
    commitData((prev) => ({
      ...prev,
      priceComparisons: [entry, ...prev.priceComparisons],
    }));
  };

  const handleDeleteQuote = (id: string) => {
    commitData((prev) => ({
      ...prev,
      priceComparisons: prev.priceComparisons.filter((q) => q.id !== id),
    }));
  };

  if (isLocked && data.security.pinHash) {
    return (
      <PinLockScreen
        expectedHash={data.security.pinHash}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className="min-h-screen marble-backdrop text-[var(--text-primary)] pb-24 md:pb-12">
      <TopNavBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAddItem={() => {
          setEditingItem(null);
          setItemModalOpen(true);
        }}
      />

      {/* Offline Notification */}
      {!isOnline && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
          <div className="rounded-xl border border-[var(--border-strong)] bg-black/85 px-4 py-2 text-xs text-[var(--accent-bright)] flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            Offline Mode — All cached files and local browser records remain fully functional.
          </div>
        </div>
      )}

      {/* Golden Celebration Toast */}
      {celebrationMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-18 left-1/2 -translate-x-1/2 z-50 celebrate-banner w-[92%] max-w-md"
        >
          <div className="rounded-xl border border-[#FFD700] bg-gradient-to-r from-[#1B5E20] via-[#111111] to-[#3d2f07] px-5 py-3.5 shadow-[0_12px_36px_rgba(212,175,55,0.45)] flex items-center gap-3">
            {celebrationMsg.startsWith('Achievement') ? (
              <Award className="w-5 h-5 text-[#FFD700] shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#86EFAC] shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-semibold text-[#FFF1B8]">
              {celebrationMsg}
            </span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        <BrandShowcaseHero
          theme={data.theme}
          onChangeTheme={(theme: AppTheme) => commitData((prev) => ({ ...prev, theme }))}
          hasPin={Boolean(data.security.pinHash)}
          onLockNow={() => setIsLocked(true)}
          onOpenVault={() => handleNavigate('vault')}
          onOpenAssistant={() => handleNavigate('assistant')}
        />

        {/* Quick Breadcrumb Back to My Empire when inside a sub-module */}
        {activeSection !== 'empire' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleNavigate('empire')}
              className="text-[var(--accent-gold)] hover:text-[var(--accent-bright)] font-medium"
            >
              ← Back to MY EMPIRE
            </button>
            <span className="text-[var(--text-muted)]">
              Auto-saved locally in browser storage
            </span>
          </div>
        )}

        {activeSection === 'empire' && (
          <EmpireHome data={data} onNavigate={handleNavigate} />
        )}

        {activeSection === 'shopping' && (
          <ShoppingSection
            items={data.items}
            categories={data.categories}
            rooms={data.rooms}
            photoScale={data.security.photoScale}
            mediaVersion={mediaVersion}
            onChangePhotoScale={(photoScale) =>
              commitData((prev) => ({
                ...prev,
                security: { ...prev.security, photoScale },
              }))
            }
            onOpenAdd={() => {
              setEditingItem(null);
              setItemModalOpen(true);
            }}
            onOpenEdit={(item) => {
              setEditingItem(item);
              setItemModalOpen(true);
            }}
            onToggleBought={handleToggleBought}
            onUpdatePrice={handleUpdatePrice}
            onUpdateQuantity={handleUpdateQuantity}
            onDeleteItem={handleDeleteItem}
            deletedBuffer={deletedBuffer}
            onUndoDelete={handleUndoDelete}
            onCreateCategory={handleCreateCategory}
            onRenameCategory={handleRenameCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )}

        {activeSection === 'dream-house' && (
          <DreamHouseSection
            rooms={data.rooms}
            items={data.items}
            onAddRoom={handleAddRoom}
            onDeleteRoom={handleDeleteRoom}
            onToggleBought={handleToggleBought}
            onOpenEditItem={(item) => {
              setEditingItem(item);
              setItemModalOpen(true);
            }}
          />
        )}

        {activeSection === 'dream-garage' && (
          <DreamGarageSection
            vehicles={data.vehicles}
            mediaVersion={mediaVersion}
            onSaveVehicle={handleSaveVehicle}
            onDeleteVehicle={handleDeleteVehicle}
            onMediaUpdated={() => setMediaVersion((v) => v + 1)}
          />
        )}

        {activeSection === 'wealth-tracker' && (
          <WealthTrackerSection data={data} onUpdateWealth={handleUpdateWealth} />
        )}

        {activeSection === 'hustle-journal' && (
          <HustleJournalSection
            entries={data.hustleEntries}
            savingsGoals={data.wealth.savingsGoals}
            onAddEntry={handleAddHustle}
            onDeleteEntry={handleDeleteHustle}
          />
        )}

        {activeSection === 'vision-board' && (
          <VisionBoardSection
            dreams={data.visionDreams}
            categories={data.visionCategories}
            mediaVersion={mediaVersion}
            onAddDream={handleAddDream}
            onToggleAchieved={handleToggleDreamAchieved}
            onDeleteDream={handleDeleteDream}
            onAddCategory={handleAddVisionCat}
            onMediaUpdated={() => setMediaVersion((v) => v + 1)}
          />
        )}

        {activeSection === 'achievements' && (
          <AchievementsSection unlockedMap={data.unlockedAchievements} />
        )}

        {activeSection === 'calendar' && (
          <CalendarSection
            events={data.calendarEvents}
            categories={data.categories}
            onSaveEvent={handleSaveCalendarEvent}
            onDeleteEvent={handleDeleteCalendarEvent}
          />
        )}

        {activeSection === 'price-comparison' && (
          <PriceComparisonSection
            entries={data.priceComparisons}
            onAddEntry={handleAddQuote}
            onDeleteEntry={handleDeleteQuote}
          />
        )}

        {activeSection === 'financial-reports' && (
          <FinancialReportsSection data={data} />
        )}

        {activeSection === 'assistant' && (
          <SmartAssistantSection
            data={data}
            onNavigate={handleNavigate}
            onEditItem={(item) => {
              setEditingItem(item);
              setItemModalOpen(true);
            }}
          />
        )}

        {activeSection === 'vault' && (
          <DataVaultSection
            data={data}
            onReplaceAllData={(next) => {
              setData(next);
              setMediaVersion((v) => v + 1);
            }}
            onUpdatePinHash={(pinHash) =>
              commitData((prev) => ({
                ...prev,
                security: { ...prev.security, pinHash },
              }))
            }
            onLockNow={() => setIsLocked(true)}
          />
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6 text-center space-y-1 border-t border-[var(--border-subtle)] mt-12">
        <p className="font-display text-xs tracking-[0.18em] text-[var(--accent-gold)]">
          JAY TECH INNOVATION · NYATI MOTORS
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          BUILDING MY EMPIRE, ONE DREAM AT A TIME. · Private browser storage — export backups regularly.
        </p>
      </footer>

      <MobileBottomNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAddItem={() => {
          setEditingItem(null);
          setItemModalOpen(true);
        }}
      />

      <ItemModal
        isOpen={itemModalOpen}
        editingItem={editingItem}
        categories={data.categories}
        rooms={data.rooms}
        onClose={() => {
          setItemModalOpen(false);
          setEditingItem(null);
        }}
        onSaveItem={handleSaveItem}
        onCreateCategory={handleCreateCategory}
      />
    </div>
  );
}
