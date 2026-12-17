export type AppTheme = 'classic-gold' | 'royal-black' | 'diamond-luxury';

export type SectionId =
  | 'empire'
  | 'shopping'
  | 'dream-house'
  | 'dream-garage'
  | 'wealth-tracker'
  | 'hustle-journal'
  | 'vision-board'
  | 'achievements'
  | 'calendar'
  | 'price-comparison'
  | 'financial-reports'
  | 'assistant'
  | 'vault';

export type ItemPriority = 'Essential' | 'High' | 'Medium' | 'Dream';

export interface CategoryDef {
  id: string;
  name: string;
  icon: string;
  isCustom?: boolean;
  defaultRoomId?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  categoryId: string;
  houseRoomId?: string;
  quantity: number;
  actualPrice: number | null; // null = "Not Set", 0 = UGX 0
  bought: boolean;
  priority: ItemPriority;
  brandPreference: string;
  purchaseLocation: string;
  purchaseDate: string; // ISO YYYY-MM-DD or ''
  description: string;
  notes: string;
  warrantyInfo: string;
  photoKey?: string; // IndexedDB key or static asset path
  receiptKey?: string; // IndexedDB key
  isDreamItem?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DreamRoom {
  id: string;
  name: string;
  description: string;
  isCustom?: boolean;
}

export interface DreamVehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  targetPrice: number | null;
  amountSaved: number;
  purchased: boolean;
  notes: string;
  photoKey?: string;
  staticImage?: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  notes: string;
}

export interface BudgetAllocation {
  id: string;
  categoryId: string;
  allocatedAmount: number;
}

export interface WealthState {
  totalMoneySaved: number;
  monthlySavingsTarget: number;
  monthlyExpenses: number;
  shoppingBudgetLimit: number | null;
  savingsGoals: SavingsGoal[];
  budgetAllocations: BudgetAllocation[];
}

export interface HustleEntry {
  id: string;
  date: string; // YYYY-MM-DD
  activity: string;
  amountEarned: number;
  amountSaved: number;
  amountSpent: number;
  notes: string;
}

export interface VisionDream {
  id: string;
  title: string;
  category: string;
  description: string;
  targetDate: string;
  achieved: boolean;
  photoKey?: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string;
  estimatedAmount: number | null;
  completed: boolean;
  reminderEnabled: boolean;
  notes: string;
}

export interface PriceComparisonEntry {
  id: string;
  productName: string;
  shopName: string;
  location: string;
  quotedPrice: number;
  dateChecked: string;
  notes: string;
}

export interface SecuritySettings {
  pinHash: string | null; // null = unlocked / no PIN set
  photoScale: 'compact' | 'standard' | 'large';
}

export interface AppData {
  version: number;
  seededDefaults: boolean;
  theme: AppTheme;
  categories: CategoryDef[];
  items: ShoppingItem[];
  rooms: DreamRoom[];
  vehicles: DreamVehicle[];
  wealth: WealthState;
  hustleEntries: HustleEntry[];
  visionDreams: VisionDream[];
  visionCategories: string[];
  calendarEvents: CalendarEvent[];
  priceComparisons: PriceComparisonEntry[];
  unlockedAchievements: Record<string, string>; // badgeId -> ISO timestamp
  security: SecuritySettings;
}

export interface ShoppingSummary {
  totalItems: number;
  boughtItemsCount: number;
  unboughtItemsCount: number;
  pricedItemsCount: number;
  unpricedItemsCount: number;
  totalRecordedCost: number;
  amountSpent: number;
  unboughtRecordedCost: number;
  completionPercentage: number;
  hasMissingPrices: boolean;
}
