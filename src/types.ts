export type ProfessionId =
  | 'librarian'
  | 'armorer'
  | 'weaponsmith'
  | 'toolsmith'
  | 'cleric'
  | 'farmer'
  | 'fletcher'
  | 'cartographer'
  | 'butcher'
  | 'leatherworker'
  | 'mason'
  | 'shepherd'
  | 'fisherman';

export type VillagerTier = 'Novice' | 'Apprentice' | 'Journeyman' | 'Expert' | 'Master';

export type EnchantmentCategory =
  | 'Armor'
  | 'Weapon'
  | 'Tool'
  | 'Ranged'
  | 'Trident'
  | 'Fishing'
  | 'Universal';

export interface EnchantmentInfo {
  id: string;
  name: string;
  maxLevel: string;
  category: EnchantmentCategory;
  appliesTo: string;
  emeraldRange: string;
  librarianTradable: boolean;
  exclusiveWith?: string[];
  editionNote?: string;
  keywords: string[];
}

export interface TradeInfo {
  id: string;
  professionId: ProfessionId;
  name: string;
  tier: VillagerTier;
  direction: 'sell-to-villager' | 'buy-from-villager';
  cost: string;
  rollOdds: string;
  exclusiveWith?: string[];
  inputIcon: string;
  outputIcon: string;
  keywords: string[];
}

export interface ProfessionInfo {
  id: ProfessionId;
  name: string;
  workstation: string;
  color: string;
  bgTint: string;
  icon: string;
  trades: TradeInfo[];
}

export interface PlannedTrade {
  id: string;
  label: string;
  kind: 'enchantment' | 'trade';
  refId?: string;
  priceNote?: string;
  inputIcon?: string;
  outputIcon?: string;
}

export interface VillagerAssignment {
  id: string;
  professionId: ProfessionId;
  nickname: string;
  trades: PlannedTrade[];
  placed: boolean;
  cured: boolean;
  notes?: string;
}

export type SwapperCapacity = 1 | 2 | 3 | 4;

export interface HallBay {
  id: string;
  name: string;
  capacity: SwapperCapacity;
  slots: (VillagerAssignment | null)[]; // length === capacity
}

export interface TradingHallState {
  hallName: string;
  bays: HallBay[];
  hiddenEnchantmentIds?: string[];
}

export interface DragPayload {
  source: 'palette-profession' | 'palette-enchantment' | 'palette-trade' | 'hall-slot';
  professionId: ProfessionId;
  enchantment?: EnchantmentInfo;
  trade?: TradeInfo;
  fromBayId?: string;
  fromSlotIndex?: number;
}
