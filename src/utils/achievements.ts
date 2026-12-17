import { AppData } from '../types/empire';
import { computeShoppingSummary } from './formatters';

export function evaluateUnlockedAchievements(data: AppData): {
  updatedMap: Record<string, string>;
  newlyUnlockedIds: string[];
} {
  const next = { ...data.unlockedAchievements };
  const newlyUnlockedIds: string[] = [];
  const now = new Date().toISOString();
  const summary = computeShoppingSummary(data.items);

  const unlock = (id: string, condition: boolean) => {
    if (condition && !next[id]) {
      next[id] = now;
      newlyUnlockedIds.push(id);
    }
  };

  unlock('first-purchase', summary.boughtItemsCount >= 1);
  unlock('ten-items-bought', summary.boughtItemsCount >= 10);
  unlock('fifty-percent-shopping', summary.totalItems > 0 && summary.completionPercentage >= 50);
  unlock('hundred-percent-shopping', summary.totalItems > 0 && summary.boughtItemsCount === summary.totalItems);

  // First room completed
  const anyRoomComplete = data.rooms.some((room) => {
    const roomItems = data.items.filter((it) => it.houseRoomId === room.id);
    return roomItems.length > 0 && roomItems.every((it) => it.bought);
  });
  unlock('first-room-completed', anyRoomComplete);

  // First savings goal reached
  const anyGoalComplete = data.wealth.savingsGoals.some(
    (g) => g.targetAmount > 0 && g.savedAmount >= g.targetAmount
  );
  unlock('first-savings-goal', anyGoalComplete);

  // Dream garage started
  const garageStarted = data.vehicles.some((v) => v.amountSaved > 0 || v.purchased);
  unlock('dream-garage-started', garageStarted);

  // Hustle builder
  unlock('hustle-builder', data.hustleEntries.length >= 5);

  return { updatedMap: next, newlyUnlockedIds };
}
