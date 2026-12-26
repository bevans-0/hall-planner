import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { EnchantmentChecklistModal } from './components/EnchantmentChecklistModal';
import { SwapperBayCard } from './components/SwapperBayCard';
import { TradeCatalog } from './components/TradeCatalog';
import { VillagerEditorModal } from './components/VillagerEditorModal';
import { BLANK_HALL_PRESET } from './data/presets';
import type {
  DragPayload,
  SwapperCapacity,
  TradingHallState,
  VillagerAssignment,
} from './types';
import {
  createAssignmentFromPayload,
  createEmptyBay,
  getTradeConflictReason,
  loadHallState,
  resizeBayCapacity,
  saveHallState,
  uid,
} from './utils/hallHelpers';

const DRAG_MIME = 'application/x-mc-villager-hall';

export function App() {
  const [hall, setHall] = useState<TradingHallState>(() =>
    loadHallState(BLANK_HALL_PRESET)
  );
  const [hallQuery, setHallQuery] = useState('');
  const [placementFilter, setPlacementFilter] = useState<'all' | 'placed' | 'unplaced'>('all');
  const [editingTarget, setEditingTarget] = useState<{
    bayId: string;
    slotIndex: number;
  } | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveHallState(hall);
  }, [hall]);

  // Compute stats & enchantment coverage
  const {
    totalSlots,
    occupiedSlots,
    placedVillagers,
    placedEnchantmentIds,
    plannedEnchantmentIds,
  } = useMemo(() => {
    let total = 0;
    let occupied = 0;
    let placed = 0;
    const placedEnch = new Set<string>();
    const plannedEnch = new Set<string>();

    for (const bay of hall.bays) {
      total += bay.capacity;
      for (const slot of bay.slots) {
        if (!slot) continue;
        occupied += 1;
        if (slot.placed) placed += 1;
        for (const tr of slot.trades) {
          if (tr.kind === 'enchantment' && tr.refId) {
            if (slot.placed) {
              placedEnch.add(tr.refId);
            } else {
              plannedEnch.add(tr.refId);
            }
          }
        }
      }
    }

    return {
      totalSlots: total,
      occupiedSlots: occupied,
      placedVillagers: placed,
      placedEnchantmentIds: placedEnch,
      plannedEnchantmentIds: plannedEnch,
    };
  }, [hall]);

  const progressPct =
    occupiedSlots > 0 ? Math.round((placedVillagers / occupiedSlots) * 100) : 0;

  const hiddenEnchantmentIds = useMemo(
    () => new Set(hall.hiddenEnchantmentIds ?? []),
    [hall.hiddenEnchantmentIds]
  );

  const handleToggleHideEnchantment = (enchantmentId: string) => {
    setHall((prev) => {
      const current = prev.hiddenEnchantmentIds ?? [];
      const exists = current.includes(enchantmentId);
      const next = exists
        ? current.filter((id) => id !== enchantmentId)
        : [...current, enchantmentId];
      return {
        ...prev,
        hiddenEnchantmentIds: next.length > 0 ? next : undefined,
      };
    });
  };

  // Bay operations
  const handleAddBay = (capacity: SwapperCapacity) => {
    const num = hall.bays.length + 1;
    const label =
      capacity === 1
        ? `Bay ${num} · Single Cell (1-Slot)`
        : `Bay ${num} · ${capacity}-Swapper`;
    setHall((prev) => ({
      ...prev,
      bays: [...prev.bays, createEmptyBay(label, capacity)],
    }));
  };

  const handleRenameBay = (bayId: string, name: string) => {
    setHall((prev) => ({
      ...prev,
      bays: prev.bays.map((b) => (b.id === bayId ? { ...b, name } : b)),
    }));
  };

  const handleChangeCapacity = (bayId: string, capacity: SwapperCapacity) => {
    setHall((prev) => ({
      ...prev,
      bays: prev.bays.map((b) =>
        b.id === bayId ? resizeBayCapacity(b, capacity) : b
      ),
    }));
  };

  const handleDeleteBay = (bayId: string) => {
    setHall((prev) => ({
      ...prev,
      bays: prev.bays.filter((b) => b.id !== bayId),
    }));
  };

  const handleTogglePlaced = (bayId: string, slotIndex: number) => {
    setHall((prev) => ({
      ...prev,
      bays: prev.bays.map((b) => {
        if (b.id !== bayId) return b;
        const nextSlots = [...b.slots];
        const current = nextSlots[slotIndex];
        if (!current) return b;
        nextSlots[slotIndex] = { ...current, placed: !current.placed };
        return { ...b, slots: nextSlots };
      }),
    }));
  };

  const handleClearSlot = (bayId: string, slotIndex: number) => {
    setHall((prev) => ({
      ...prev,
      bays: prev.bays.map((b) => {
        if (b.id !== bayId) return b;
        const nextSlots = [...b.slots];
        nextSlots[slotIndex] = null;
        return { ...b, slots: nextSlots };
      }),
    }));
  };

  // Drag & Drop handlers
  const handleDragStartPayload = (e: React.DragEvent, payload: DragPayload) => {
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleDragStartSlot = (
    e: React.DragEvent,
    bayId: string,
    slotIndex: number,
    villager: VillagerAssignment
  ) => {
    const payload: DragPayload = {
      source: 'hall-slot',
      professionId: villager.professionId,
      fromBayId: bayId,
      fromSlotIndex: slotIndex,
    };
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnSlot = (
    e: React.DragEvent,
    targetBayId: string,
    targetSlotIndex: number
  ) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData(DRAG_MIME);
    if (!raw) return;

    let payload: DragPayload;
    try {
      payload = JSON.parse(raw) as DragPayload;
    } catch {
      return;
    }

    setHall((prev) => {
      // Moving or swapping an existing villager between slots
      if (
        payload.source === 'hall-slot' &&
        payload.fromBayId !== undefined &&
        payload.fromSlotIndex !== undefined
      ) {
        const { fromBayId, fromSlotIndex } = payload;
        if (fromBayId === targetBayId && fromSlotIndex === targetSlotIndex) {
          return prev;
        }

        const sourceBay = prev.bays.find((b) => b.id === fromBayId);
        const targetBay = prev.bays.find((b) => b.id === targetBayId);
        if (!sourceBay || !targetBay) return prev;

        const movingVillager = sourceBay.slots[fromSlotIndex];
        const displacedVillager = targetBay.slots[targetSlotIndex];
        if (!movingVillager) return prev;

        return {
          ...prev,
          bays: prev.bays.map((b) => {
            if (b.id !== fromBayId && b.id !== targetBayId) return b;
            const nextSlots = [...b.slots];
            if (b.id === fromBayId && b.id === targetBayId) {
              nextSlots[targetSlotIndex] = movingVillager;
              nextSlots[fromSlotIndex] = displacedVillager ?? null;
            } else if (b.id === fromBayId) {
              nextSlots[fromSlotIndex] = displacedVillager ?? null;
            } else if (b.id === targetBayId) {
              nextSlots[targetSlotIndex] = movingVillager;
            }
            return { ...b, slots: nextSlots };
          }),
        };
      }

      // Dropping from palette
      const targetBay = prev.bays.find((b) => b.id === targetBayId);
      if (!targetBay) return prev;
      const existing = targetBay.slots[targetSlotIndex];

      // If dropping a trade/enchantment onto an existing villager of the same profession, append the trade!
      if (
        existing &&
        existing.professionId === payload.professionId &&
        (payload.enchantment || payload.trade)
      ) {
        const newTrade = payload.enchantment
          ? {
              id: uid('tr'),
              label: payload.enchantment.name,
              kind: 'enchantment' as const,
              refId: payload.enchantment.id,
              priceNote:
                payload.enchantment.emeraldRange === 'Loot Only'
                  ? 'Loot'
                  : `${payload.enchantment.emeraldRange} Em`,
              inputIcon: './mc-icons/emerald.png',
              outputIcon: './mc-icons/enchanted_book.png',
            }
          : payload.trade
            ? {
                id: uid('tr'),
                label: payload.trade.name,
                kind: 'trade' as const,
                refId: payload.trade.id,
                priceNote: payload.trade.cost,
                inputIcon: payload.trade.inputIcon,
                outputIcon: payload.trade.outputIcon,
              }
            : null;

        if (!newTrade) return prev;
        const conflictReason = getTradeConflictReason(
          existing.professionId,
          existing.trades,
          newTrade
        );
        if (conflictReason) return prev;

        const updatedVillager: VillagerAssignment = {
          ...existing,
          trades: [...existing.trades, newTrade],
        };

        return {
          ...prev,
          bays: prev.bays.map((b) => {
            if (b.id !== targetBayId) return b;
            const nextSlots = [...b.slots];
            nextSlots[targetSlotIndex] = updatedVillager;
            return { ...b, slots: nextSlots };
          }),
        };
      }

      // Otherwise create a new villager assignment in this slot
      const created = createAssignmentFromPayload(payload);
      return {
        ...prev,
        bays: prev.bays.map((b) => {
          if (b.id !== targetBayId) return b;
          const nextSlots = [...b.slots];
          nextSlots[targetSlotIndex] = created;
          return { ...b, slots: nextSlots };
        }),
      };
    });
  };

  // Quick-add from palette to the first empty slot (or create a new 4-swapper if all full)
  const handleQuickAdd = (payload: DragPayload) => {
    const created = createAssignmentFromPayload(payload);
    setHall((prev) => {
      for (let i = 0; i < prev.bays.length; i++) {
        const bay = prev.bays[i];
        const emptyIdx = bay.slots.findIndex((s) => s === null);
        if (emptyIdx !== -1) {
          const nextBays = [...prev.bays];
          const nextSlots = [...bay.slots];
          nextSlots[emptyIdx] = created;
          nextBays[i] = { ...bay, slots: nextSlots };
          return { ...prev, bays: nextBays };
        }
      }
      // No empty slot: append a new 4-swapper bay
      const newBay = createEmptyBay(`Bay ${prev.bays.length + 1} · 4-Swapper`, 4);
      newBay.slots[0] = created;
      return { ...prev, bays: [...prev.bays, newBay] };
    });
  };

  // Export / Import / Reset
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(hall, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${hall.hallName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'trading-hall'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TradingHallState;
        if (parsed && Array.isArray(parsed.bays)) {
          setHall(parsed);
        }
      } catch {
        // ignore invalid JSON
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const editingVillagerData = useMemo(() => {
    if (!editingTarget) return null;
    const bay = hall.bays.find((b) => b.id === editingTarget.bayId);
    if (!bay) return null;
    const villager = bay.slots[editingTarget.slotIndex];
    if (!villager) return null;
    return { bay, villager, slotIndex: editingTarget.slotIndex };
  }, [editingTarget, hall.bays]);

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-group">
          <div className="brand-logo" aria-hidden="true">
            <img src="./mc-icons/emerald.png" alt="Emerald" className="mc-icon mc-icon-lg" />
          </div>
          <div>
            <input
              type="text"
              className="hall-title-input"
              value={hall.hallName}
              onChange={(e) => setHall({ ...hall, hallName: e.target.value })}
              aria-label="Trading hall name"
            />
            <div className="hall-subtitle">
              {hall.bays.length} Swapper Bays · {totalSlots} Total Slots
            </div>
          </div>
        </div>

        <div className="header-stats">
          <div className="progress-pill" title="Villagers actually placed in your world">
            <span>
              <strong>{placedVillagers}</strong> / {occupiedSlots} Placed ({progressPct}%)
            </span>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn"
              onClick={() => setShowChecklist(true)}
            >
              <BookOpen size={14} />
              Max Enchants ({placedEnchantmentIds.size + plannedEnchantmentIds.size})
            </button>

            <button type="button" className="btn" onClick={handleExport}>
              <Download size={14} />
              Export
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />

            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setHall(BLANK_HALL_PRESET)}
              title="Clear to a blank hall"
            >
              Blank
            </button>
          </div>
        </div>
      </header>

      <div className="workspace-body">
        <TradeCatalog
          placedEnchantmentIds={placedEnchantmentIds}
          plannedEnchantmentIds={plannedEnchantmentIds}
          hiddenEnchantmentIds={hiddenEnchantmentIds}
          onToggleHideEnchantment={handleToggleHideEnchantment}
          onQuickAdd={handleQuickAdd}
          onDragStartPayload={handleDragStartPayload}
        />

        <main className="hall-main">
          <div className="hall-toolbar">
            <div className="toolbar-left">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleAddBay(4)}
              >
                <Plus size={15} />
                Add 4-Swapper
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleAddBay(3)}
              >
                <Plus size={14} />
                Add 3-Swapper
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleAddBay(2)}
              >
                <Plus size={14} />
                Add 2-Swapper
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleAddBay(1)}
              >
                <Plus size={14} />
                Add 1-Slot
              </button>
            </div>

            <div className="toolbar-left">
              <div className="search-box">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="hall-search-input"
                  placeholder="Find in hall (e.g. Mending)..."
                  value={hallQuery}
                  onChange={(e) => setHallQuery(e.target.value)}
                />
                {hallQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setHallQuery('')}
                    aria-label="Clear hall search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="filter-chips">
                <button
                  type="button"
                  className={`chip ${placementFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setPlacementFilter('all')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`chip ${placementFilter === 'unplaced' ? 'active' : ''}`}
                  onClick={() => setPlacementFilter('unplaced')}
                >
                  Planned Only
                </button>
                <button
                  type="button"
                  className={`chip ${placementFilter === 'placed' ? 'active' : ''}`}
                  onClick={() => setPlacementFilter('placed')}
                >
                  Placed Only
                </button>
              </div>
            </div>
          </div>

          <div className="hall-scroll">
            {hall.bays.length === 0 ? (
              <div
                style={{
                  border: '1.5px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 40,
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                No swapper bays yet. Click <strong>Add 4-Swapper</strong> above to start plotting your trading hall.
              </div>
            ) : (
              hall.bays.map((bay) => (
                <SwapperBayCard
                  key={bay.id}
                  bay={bay}
                  hallQuery={hallQuery}
                  placementFilter={placementFilter}
                  onRenameBay={handleRenameBay}
                  onChangeCapacity={handleChangeCapacity}
                  onDeleteBay={handleDeleteBay}
                  onTogglePlaced={handleTogglePlaced}
                  onClearSlot={handleClearSlot}
                  onEditVillager={(bayId, slotIndex) =>
                    setEditingTarget({ bayId, slotIndex })
                  }
                  onDropOnSlot={handleDropOnSlot}
                  onDragStartSlot={handleDragStartSlot}
                />
              ))
            )}
          </div>
        </main>
      </div>

      {editingVillagerData && (
        <VillagerEditorModal
          villager={editingVillagerData.villager}
          bayName={editingVillagerData.bay.name}
          slotIndex={editingVillagerData.slotIndex}
          onClose={() => setEditingTarget(null)}
          onSave={(updated) => {
            setHall((prev) => ({
              ...prev,
              bays: prev.bays.map((b) => {
                if (b.id !== editingVillagerData.bay.id) return b;
                const nextSlots = [...b.slots];
                nextSlots[editingVillagerData.slotIndex] = updated;
                return { ...b, slots: nextSlots };
              }),
            }));
            setEditingTarget(null);
          }}
        />
      )}

      {showChecklist && (
        <EnchantmentChecklistModal
          placedEnchantmentIds={placedEnchantmentIds}
          plannedEnchantmentIds={plannedEnchantmentIds}
          hiddenEnchantmentIds={hiddenEnchantmentIds}
          onToggleHideEnchantment={handleToggleHideEnchantment}
          onQuickAddEnchantment={handleQuickAdd}
          onClose={() => setShowChecklist(false)}
        />
      )}
    </div>
  );
}

export default App;
