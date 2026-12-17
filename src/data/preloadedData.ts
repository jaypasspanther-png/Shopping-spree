import {
  AppData,
  CategoryDef,
  DreamRoom,
  DreamVehicle,
  ItemPriority,
  ShoppingItem,
} from '../types/empire';

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  { id: 'cat-electrical', name: 'Electrical', icon: 'Zap', defaultRoomId: 'room-electrical' },
  { id: 'cat-appliances', name: 'Home Appliances', icon: 'Refrigerator', defaultRoomId: 'room-kitchen' },
  { id: 'cat-entertainment', name: 'TVs & Entertainment', icon: 'Tv', defaultRoomId: 'room-entertainment' },
  { id: 'cat-furniture', name: 'Furniture', icon: 'Armchair', defaultRoomId: 'room-living' },
  { id: 'cat-kitchen', name: 'Kitchen', icon: 'UtensilsCrossed', defaultRoomId: 'room-kitchen' },
  { id: 'cat-bedroom', name: 'Bedroom', icon: 'BedDouble', defaultRoomId: 'room-bedroom' },
  { id: 'cat-library', name: 'Library', icon: 'BookOpen', defaultRoomId: 'room-library' },
  { id: 'cat-living', name: 'Living Room', icon: 'Sofa', defaultRoomId: 'room-living' },
  { id: 'cat-bathroom', name: 'Bathroom', icon: 'Bath', defaultRoomId: 'room-bathroom' },
  { id: 'cat-liquor-bar', name: 'Liquor Bar Corner', icon: 'Wine', defaultRoomId: 'room-liquor-bar' },
  { id: 'cat-building', name: 'House Building', icon: 'Hammer', defaultRoomId: 'room-construction' },
  { id: 'cat-motorcycle', name: 'Motorcycle', icon: 'Bike' },
  { id: 'cat-car', name: 'Car', icon: 'Car' },
  { id: 'cat-aeroplane', name: 'Aeroplane', icon: 'Plane' },
  { id: 'cat-other', name: 'Other / Custom', icon: 'Sparkles' },
];

export const DEFAULT_DREAM_ROOMS: DreamRoom[] = [
  { id: 'room-living', name: 'Living Room', description: 'Main reception lounge, seating, and centerpiece furnishings' },
  { id: 'room-bedroom', name: 'Bedroom', description: 'Master suite bedding, wardrobes, and soft furnishings' },
  { id: 'room-kitchen', name: 'Kitchen', description: 'Culinary appliances, cabinetry, and dining ware' },
  { id: 'room-bathroom', name: 'Bathroom', description: 'Sanitary fittings, water heating, and bath linens' },
  { id: 'room-library', name: 'Library', description: 'Executive study, bespoke shelving, and Nyati signature pieces' },
  { id: 'room-entertainment', name: 'Entertainment Room', description: 'Cinema screens, acoustics, connectivity, and security' },
  { id: 'room-liquor-bar', name: 'Liquor Bar Corner', description: 'Private lounge bar cabinet, glassware, and reserve collection' },
  { id: 'room-electrical', name: 'Electrical Installation', description: 'Solar power, backup generation, lighting, and climate control' },
  { id: 'room-construction', name: 'Construction Materials', description: 'Structural core, finishes, roofing, and architectural openings' },
];

interface SeedSpec {
  id: string;
  name: string;
  categoryId: string;
  houseRoomId?: string;
  priority?: ItemPriority;
  isDreamItem?: boolean;
}

const PRELOADED_ITEM_SPECS: SeedSpec[] = [
  // ELECTRICAL
  { id: 'seed-elec-1', name: 'Solar Panel', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'High' },
  { id: 'seed-elec-2', name: 'Inverter', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'High' },
  { id: 'seed-elec-3', name: 'Generator', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'High' },
  { id: 'seed-elec-4', name: 'LED Bulbs', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'Essential' },
  { id: 'seed-elec-5', name: 'Chandelier', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'Medium' },
  { id: 'seed-elec-6', name: 'Wiring + Sockets', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'Essential' },
  { id: 'seed-elec-7', name: 'Stabilizer', categoryId: 'cat-electrical', houseRoomId: 'room-electrical', priority: 'High' },

  // HOME APPLIANCES
  { id: 'seed-app-1', name: 'Fridge', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-app-2', name: 'Cooker', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-app-3', name: 'Microwave', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Medium' },
  { id: 'seed-app-4', name: 'Washing Machine', categoryId: 'cat-appliances', houseRoomId: 'room-bathroom', priority: 'High' },
  { id: 'seed-app-5', name: 'Kettle', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-app-6', name: 'Blender', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Medium' },
  { id: 'seed-app-7', name: 'Water Dispenser', categoryId: 'cat-appliances', houseRoomId: 'room-kitchen', priority: 'Medium' },
  { id: 'seed-app-8', name: 'Fan', categoryId: 'cat-appliances', houseRoomId: 'room-electrical', priority: 'Medium' },
  { id: 'seed-app-9', name: 'Air Conditioner', categoryId: 'cat-appliances', houseRoomId: 'room-electrical', priority: 'High' },
  { id: 'seed-app-10', name: 'Iron', categoryId: 'cat-appliances', houseRoomId: 'room-bedroom', priority: 'Essential' },

  // TVs & ENTERTAINMENT
  { id: 'seed-tv-1', name: 'TV 55 inch', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'High' },
  { id: 'seed-tv-2', name: 'TV 32 inch', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'Medium' },
  { id: 'seed-tv-3', name: 'TV Stand', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'Medium' },
  { id: 'seed-tv-4', name: 'DSTV Decoder', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'Medium' },
  { id: 'seed-tv-5', name: 'Sound System', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'High' },
  { id: 'seed-tv-6', name: 'WiFi Router', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'Essential' },
  { id: 'seed-tv-7', name: 'CCTV Cameras', categoryId: 'cat-entertainment', houseRoomId: 'room-entertainment', priority: 'High' },

  // FURNITURE
  { id: 'seed-furn-1', name: 'Sofa Set', categoryId: 'cat-furniture', houseRoomId: 'room-living', priority: 'High' },
  { id: 'seed-furn-2', name: 'Coffee Table', categoryId: 'cat-furniture', houseRoomId: 'room-living', priority: 'Medium' },
  { id: 'seed-furn-3', name: 'Dining Table + Chairs', categoryId: 'cat-furniture', houseRoomId: 'room-living', priority: 'High' },
  { id: 'seed-furn-4', name: 'Bed 5x6', categoryId: 'cat-furniture', houseRoomId: 'room-bedroom', priority: 'Essential' },
  { id: 'seed-furn-5', name: 'Mattress', categoryId: 'cat-furniture', houseRoomId: 'room-bedroom', priority: 'Essential' },
  { id: 'seed-furn-6', name: 'Wardrobe', categoryId: 'cat-furniture', houseRoomId: 'room-bedroom', priority: 'High' },
  { id: 'seed-furn-7', name: 'Dressing Mirror', categoryId: 'cat-furniture', houseRoomId: 'room-bedroom', priority: 'Medium' },

  // KITCHEN
  { id: 'seed-kit-1', name: 'Pots Set', categoryId: 'cat-kitchen', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-kit-2', name: 'Plates + Cups', categoryId: 'cat-kitchen', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-kit-3', name: 'Cutlery', categoryId: 'cat-kitchen', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-kit-4', name: 'Gas Cylinder', categoryId: 'cat-kitchen', houseRoomId: 'room-kitchen', priority: 'Essential' },
  { id: 'seed-kit-5', name: 'Kitchen Cabinets', categoryId: 'cat-kitchen', houseRoomId: 'room-kitchen', priority: 'High' },

  // BEDROOM
  { id: 'seed-bed-1', name: 'Bed Sheets', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Essential' },
  { id: 'seed-bed-2', name: 'Duvet', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Essential' },
  { id: 'seed-bed-3', name: 'Pillows', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Essential' },
  { id: 'seed-bed-4', name: 'Curtains', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Medium' },
  { id: 'seed-bed-5', name: 'Carpet', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Medium' },
  { id: 'seed-bed-6', name: 'Mosquito Net', categoryId: 'cat-bedroom', houseRoomId: 'room-bedroom', priority: 'Essential' },

  // LIBRARY
  { id: 'seed-lib-1', name: 'Wooden Bookshelves with LED', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'High' },
  { id: 'seed-lib-2', name: 'Books', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'Medium' },
  { id: 'seed-lib-3', name: 'Globe', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'Medium' },
  { id: 'seed-lib-4', name: 'Panther Statue', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'Dream', isDreamItem: true },
  { id: 'seed-lib-5', name: 'Nyati Motors Sign', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'Dream', isDreamItem: true },
  { id: 'seed-lib-6', name: 'Reading Chair', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'High' },
  { id: 'seed-lib-7', name: 'Reading Lamp', categoryId: 'cat-library', houseRoomId: 'room-library', priority: 'Medium' },

  // LIVING ROOM
  { id: 'seed-liv-1', name: 'Sofa', categoryId: 'cat-living', houseRoomId: 'room-living', priority: 'High' },
  { id: 'seed-liv-2', name: 'TV', categoryId: 'cat-living', houseRoomId: 'room-living', priority: 'High' },
  { id: 'seed-liv-3', name: 'Coffee Table', categoryId: 'cat-living', houseRoomId: 'room-living', priority: 'Medium' },
  { id: 'seed-liv-4', name: 'Curtains', categoryId: 'cat-living', houseRoomId: 'room-living', priority: 'Medium' },

  // BATHROOM
  { id: 'seed-bath-1', name: 'Shower Set', categoryId: 'cat-bathroom', houseRoomId: 'room-bathroom', priority: 'Essential' },
  { id: 'seed-bath-2', name: 'Toilet', categoryId: 'cat-bathroom', houseRoomId: 'room-bathroom', priority: 'Essential' },
  { id: 'seed-bath-3', name: 'Mirror', categoryId: 'cat-bathroom', houseRoomId: 'room-bathroom', priority: 'Essential' },
  { id: 'seed-bath-4', name: 'Water Heater', categoryId: 'cat-bathroom', houseRoomId: 'room-bathroom', priority: 'High' },
  { id: 'seed-bath-5', name: 'Towels', categoryId: 'cat-bathroom', houseRoomId: 'room-bathroom', priority: 'Essential' },

  // LIQUOR BAR CORNER
  { id: 'seed-bar-1', name: 'Wooden Bar Cabinet', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'High' },
  { id: 'seed-bar-2', name: 'Wine Rack', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'Medium' },
  { id: 'seed-bar-3', name: 'Hanging Glasses', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'Medium' },
  { id: 'seed-bar-4', name: 'Bull Statue', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'Dream', isDreamItem: true },
  { id: 'seed-bar-5', name: 'Wine / Liquor Stock', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'Medium' },
  { id: 'seed-bar-6', name: 'Ice Bucket', categoryId: 'cat-liquor-bar', houseRoomId: 'room-liquor-bar', priority: 'Medium' },

  // HOUSE BUILDING
  { id: 'seed-bld-1', name: 'Cement', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-2', name: 'Bricks', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-3', name: 'Sand', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-4', name: 'Iron Sheets', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-5', name: 'Timber', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-6', name: 'Paint', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'High' },
  { id: 'seed-bld-7', name: 'Tiles', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'High' },
  { id: 'seed-bld-8', name: 'Doors', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },
  { id: 'seed-bld-9', name: 'Windows', categoryId: 'cat-building', houseRoomId: 'room-construction', priority: 'Essential' },

  // MOTORCYCLE
  { id: 'seed-moto-1', name: 'Motorcycle / Boda', categoryId: 'cat-motorcycle', priority: 'Dream', isDreamItem: true },
  { id: 'seed-moto-2', name: 'Bicycle', categoryId: 'cat-motorcycle', priority: 'Medium' },

  // CAR
  { id: 'seed-car-1', name: 'Toyota Land Cruiser', categoryId: 'cat-car', priority: 'Dream', isDreamItem: true },
  { id: 'seed-car-2', name: 'Range Rover', categoryId: 'cat-car', priority: 'Dream', isDreamItem: true },
  { id: 'seed-car-3', name: 'Toyota Premio', categoryId: 'cat-car', priority: 'Dream', isDreamItem: true },

  // AEROPLANE
  { id: 'seed-air-1', name: 'Private Jet', categoryId: 'cat-aeroplane', priority: 'Dream', isDreamItem: true },
];

export const DEFAULT_DREAM_VEHICLES: DreamVehicle[] = [
  {
    id: 'veh-motorcycle',
    name: 'Motorcycle',
    brand: '',
    model: '',
    targetPrice: null,
    amountSaved: 0,
    purchased: false,
    notes: '',
  },
  {
    id: 'veh-land-cruiser',
    name: 'Toyota Land Cruiser',
    brand: 'Toyota',
    model: 'Land Cruiser',
    targetPrice: null,
    amountSaved: 0,
    purchased: false,
    notes: '',
    staticImage: '/src/assets/images/garage_land_cruiser_1797512669264.jpg',
  },
  {
    id: 'veh-range-rover',
    name: 'Range Rover',
    brand: 'Land Rover',
    model: 'Range Rover',
    targetPrice: null,
    amountSaved: 0,
    purchased: false,
    notes: '',
    staticImage: '/src/assets/images/garage_range_rover_1797512670893.jpg',
  },
  {
    id: 'veh-premio',
    name: 'Toyota Premio',
    brand: 'Toyota',
    model: 'Premio',
    targetPrice: null,
    amountSaved: 0,
    purchased: false,
    notes: '',
  },
  {
    id: 'veh-private-jet',
    name: 'Private Jet',
    brand: '',
    model: 'Executive Jet',
    targetPrice: null,
    amountSaved: 0,
    purchased: false,
    notes: '',
    staticImage: '/src/assets/images/garage_private_jet_1797512672457.jpg',
  },
];

export interface AchievementBadgeDef {
  id: string;
  title: string;
  description: string;
  tier: string;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementBadgeDef[] = [
  {
    id: 'first-purchase',
    title: 'FIRST PURCHASE',
    description: 'Mark your very first shopping item as bought.',
    tier: 'Foundation',
  },
  {
    id: 'ten-items-bought',
    title: '10 ITEMS BOUGHT',
    description: 'Acquire 10 items from your empire shopping ledger.',
    tier: 'Momentum',
  },
  {
    id: 'first-room-completed',
    title: 'FIRST ROOM COMPLETED',
    description: 'Complete 100% of items in any Dream House room.',
    tier: 'Architecture',
  },
  {
    id: 'first-savings-goal',
    title: 'FIRST SAVINGS GOAL',
    description: 'Reach 100% of a savings goal in My Wealth Tracker.',
    tier: 'Treasury',
  },
  {
    id: 'dream-garage-started',
    title: 'DREAM GARAGE STARTED',
    description: 'Record savings or acquire a flagship vehicle in Nyati Garage.',
    tier: 'Fleet',
  },
  {
    id: 'fifty-percent-shopping',
    title: '50% SHOPPING COMPLETED',
    description: 'Cross the halfway milestone of your entire shopping empire.',
    tier: 'Halfway Sovereign',
  },
  {
    id: 'hundred-percent-shopping',
    title: '100% SHOPPING COMPLETED',
    description: 'Acquire every single item on your shopping list.',
    tier: 'Empire Complete',
  },
  {
    id: 'hustle-builder',
    title: 'DAILY HUSTLE BUILDER',
    description: 'Log at least 5 progress entries in My Hustle Journal.',
    tier: 'Discipline',
  },
];

export function createInitialAppData(): AppData {
  const now = new Date().toISOString();
  const items: ShoppingItem[] = PRELOADED_ITEM_SPECS.map((spec) => ({
    id: spec.id,
    name: spec.name,
    categoryId: spec.categoryId,
    houseRoomId: spec.houseRoomId,
    quantity: 1,
    actualPrice: null, // Empty price as mandated
    bought: false,
    priority: spec.priority ?? 'Medium',
    brandPreference: '',
    purchaseLocation: '',
    purchaseDate: '',
    description: '',
    notes: '',
    warrantyInfo: '',
    isDreamItem: spec.isDreamItem ?? false,
    createdAt: now,
    updatedAt: now,
  }));

  return {
    version: 1,
    seededDefaults: true,
    theme: 'classic-gold',
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    items,
    rooms: DEFAULT_DREAM_ROOMS.map((r) => ({ ...r })),
    vehicles: DEFAULT_DREAM_VEHICLES.map((v) => ({ ...v })),
    wealth: {
      totalMoneySaved: 0,
      monthlySavingsTarget: 0,
      monthlyExpenses: 0,
      shoppingBudgetLimit: null,
      savingsGoals: [],
      budgetAllocations: [],
    },
    hustleEntries: [],
    visionDreams: [],
    visionCategories: ['Real Estate', 'Vehicles & Aviation', 'Wealth & Business', 'Lifestyle & Travel', 'Family Legacy'],
    calendarEvents: [],
    priceComparisons: [],
    unlockedAchievements: {},
    security: {
      pinHash: null,
      photoScale: 'standard',
    },
  };
}
