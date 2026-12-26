import type {
  DragPayload,
  HallBay,
  PlannedTrade,
  SwapperCapacity,
  TradingHallState,
  VillagerAssignment,
} from '../types';
import { PROFESSION_MAP } from '../data/minecraftTrades';

export function uid(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36).slice(-4)}`;
}

export function createAssignmentFromPayload(payload: DragPayload): VillagerAssignment {
  const prof = PROFESSION_MAP[payload.professionId];
  const trades: PlannedTrade[] = [];
  let nickname = prof.name;

  if (payload.enchantment) {
    trades.push({
      id: uid('tr'),
      label: payload.enchantment.name,
      kind: 'enchantment',
      refId: payload.enchantment.id,
      priceNote: payload.enchantment.emeraldRange === 'Loot Only' ? 'Loot' : `${payload.enchantment.emeraldRange} Em`,
      inputIcon: './mc-icons/emerald.png',
      outputIcon: './mc-icons/enchanted_book.png',
    });
    nickname = payload.enchantment.name;
  } else if (payload.trade) {
    trades.push({
      id: uid('tr'),
      label: payload.trade.name,
      kind: 'trade',
      refId: payload.trade.id,
      priceNote: payload.trade.cost,
      inputIcon: payload.trade.inputIcon,
      outputIcon: payload.trade.outputIcon,
    });
    nickname = payload.trade.name.replace(' -> Emerald', ' Seller');
  }

  return {
    id: uid('vil'),
    professionId: payload.professionId,
    nickname,
    trades,
    placed: false,
    cured: false,
  };
}

export function resizeBayCapacity(bay: HallBay, nextCapacity: SwapperCapacity): HallBay {
  const nextSlots = [...bay.slots];
  if (nextSlots.length < nextCapacity) {
    while (nextSlots.length < nextCapacity) {
      nextSlots.push(null);
    }
  } else if (nextSlots.length > nextCapacity) {
    nextSlots.length = nextCapacity;
  }

  return {
    ...bay,
    capacity: nextCapacity,
    slots: nextSlots,
  };
}

export function createEmptyBay(name: string, capacity: SwapperCapacity = 4): HallBay {
  return {
    id: uid('bay'),
    name,
    capacity,
    slots: Array.from({ length: capacity }, () => null),
  };
}

const STORAGE_KEY = 'mc-villager-trading-hall-v2';

export function loadHallState(fallback: TradingHallState): TradingHallState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as TradingHallState;
    if (!parsed || !Array.isArray(parsed.bays)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function saveHallState(state: TradingHallState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
