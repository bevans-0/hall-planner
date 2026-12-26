import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { PROFESSION_MAP } from '../data/minecraftTrades';
import type {
  HallBay,
  SwapperCapacity,
  VillagerAssignment,
} from '../types';

interface SwapperBayCardProps {
  bay: HallBay;
  hallQuery: string;
  placementFilter: 'all' | 'placed' | 'unplaced';
  onRenameBay: (bayId: string, name: string) => void;
  onChangeCapacity: (bayId: string, capacity: SwapperCapacity) => void;
  onDeleteBay: (bayId: string) => void;
  onTogglePlaced: (bayId: string, slotIndex: number) => void;
  onClearSlot: (bayId: string, slotIndex: number) => void;
  onEditVillager: (bayId: string, slotIndex: number) => void;
  onDropOnSlot: (e: React.DragEvent, bayId: string, slotIndex: number) => void;
  onDragStartSlot: (
    e: React.DragEvent,
    bayId: string,
    slotIndex: number,
    villager: VillagerAssignment
  ) => void;
}

const CAPACITIES: SwapperCapacity[] = [1, 2, 3, 4];

export const SwapperBayCard: React.FC<SwapperBayCardProps> = ({
  bay,
  hallQuery,
  placementFilter,
  onRenameBay,
  onChangeCapacity,
  onDeleteBay,
  onTogglePlaced,
  onClearSlot,
  onEditVillager,
  onDropOnSlot,
  onDragStartSlot,
}) => {
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const occupiedCount = bay.slots.filter(Boolean).length;
  const placedCount = bay.slots.filter((s) => s?.placed).length;
  const q = hallQuery.trim().toLowerCase();

  const matchesSearch = (villager: VillagerAssignment | null): boolean => {
    if (!q) return true;
    if (!villager) return false;
    const prof = PROFESSION_MAP[villager.professionId];
    return (
      villager.nickname.toLowerCase().includes(q) ||
      prof.name.toLowerCase().includes(q) ||
      prof.workstation.toLowerCase().includes(q) ||
      villager.trades.some((t) => t.label.toLowerCase().includes(q))
    );
  };

  const matchesFilter = (villager: VillagerAssignment | null): boolean => {
    if (placementFilter === 'all') return true;
    if (!villager) return false;
    return placementFilter === 'placed' ? villager.placed : !villager.placed;
  };

  return (
    <section className="bay-card">
      <div className="bay-header">
        <div className="bay-title-row">
          <input
            type="text"
            className="bay-name-input"
            value={bay.name}
            onChange={(e) => onRenameBay(bay.id, e.target.value)}
            aria-label="Bay name"
          />
          <span
            className={`badge ${
              placedCount === bay.capacity && occupiedCount > 0
                ? 'badge-emerald'
                : 'badge-slate'
            }`}
          >
            {placedCount}/{occupiedCount || bay.capacity} Placed
          </span>
        </div>

        <div className="bay-controls">
          <div className="capacity-switcher" title="Set swapper size (1–4 villagers)">
            <span className="capacity-label">Swapper</span>
            {CAPACITIES.map((cap) => (
              <button
                key={cap}
                type="button"
                className={`capacity-btn ${bay.capacity === cap ? 'active' : ''}`}
                onClick={() => onChangeCapacity(bay.id, cap)}
              >
                {cap}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-sm btn-icon btn-danger"
            onClick={() => onDeleteBay(bay.id)}
            title="Remove this bay"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className={`slots-grid cap-${bay.capacity}`}>
        {bay.slots.map((villager, idx) => {
          const isDragOver = dragOverIndex === idx;
          const prof = villager ? PROFESSION_MAP[villager.professionId] : null;

          const searchMatched = q ? matchesSearch(villager) : false;
          const dimmedBySearch = q !== '' && !searchMatched;
          const dimmedByFilter = placementFilter !== 'all' && !matchesFilter(villager);
          const isDimmed = dimmedBySearch || dimmedByFilter;

          return (
            <div
              key={`${bay.id}-slot-${idx}`}
              className={[
                'slot-shell',
                villager ? 'occupied' : '',
                isDragOver ? 'drag-over' : '',
                villager?.placed ? 'placed' : '',
                isDimmed ? 'search-dimmed' : '',
                q && searchMatched ? 'search-highlighted' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverIndex !== idx) setDragOverIndex(idx);
              }}
              onDragLeave={() => {
                if (dragOverIndex === idx) setDragOverIndex(null);
              }}
              onDrop={(e) => {
                setDragOverIndex(null);
                onDropOnSlot(e, bay.id, idx);
              }}
            >
              <div className="slot-top-strip">
                <span>Slot {idx + 1}</span>
              </div>

              {!villager || !prof ? (
                <div className="slot-empty-body">
                  <Plus size={18} />
                  <span>Drop villager or trade here</span>
                </div>
              ) : (
                <div
                  className="villager-card-body"
                  draggable
                  onDragStart={(e) => onDragStartSlot(e, bay.id, idx, villager)}
                >
                  <div className="villager-header">
                    <div className="villager-prof-badge">
                      <div
                        className="prof-avatar"
                        style={{
                          background: prof.bgTint,
                          border: `1px solid ${prof.color}55`,
                        }}
                      >
                        <img src={prof.icon} alt={prof.name} className="mc-icon mc-icon-md" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="villager-title" title={villager.nickname}>
                          {villager.nickname}
                        </div>
                        <div className="villager-sub">
                          {prof.name} · {prof.workstation}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`placed-toggle ${villager.placed ? 'is-placed' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePlaced(bay.id, idx);
                      }}
                      title={
                        villager.placed
                          ? 'Placed in world (click to mark as planned)'
                          : 'Planned only (click to mark as placed)'
                      }
                    >
                      <Check size={12} strokeWidth={3} />
                      {villager.placed ? 'Placed' : 'Plan'}
                    </button>
                  </div>

                  <div className="trades-list">
                    {villager.trades.length === 0 ? (
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--text-muted)',
                          fontStyle: 'italic',
                          padding: '4px 0',
                        }}
                      >
                        No specific trades pinned yet
                      </div>
                    ) : (
                      villager.trades.map((tr) => {
                        const inIcon = tr.inputIcon ?? './mc-icons/emerald.png';
                        const outIcon =
                          tr.outputIcon ??
                          (tr.kind === 'enchantment'
                            ? './mc-icons/enchanted_book.png'
                            : prof.icon);
                        return (
                          <div key={tr.id} className="trade-pill">
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                              <span className="trade-pair-icons" aria-hidden="true">
                                <img src={inIcon} alt="" className="mc-icon mc-icon-xs" />
                                <span className="trade-pair-arrow">→</span>
                                <img src={outIcon} alt="" className="mc-icon mc-icon-xs" />
                              </span>
                              <span className="trade-pill-label" title={tr.label}>
                                {tr.label}
                              </span>
                            </span>
                            {tr.priceNote && (
                              <span className="trade-pill-price">{tr.priceNote}</span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="villager-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {villager.cured && (
                        <span className="badge badge-emerald" style={{ fontSize: 10 }}>
                          Cured
                        </span>
                      )}
                    </div>
                    <div className="footer-actions">
                      <button
                        type="button"
                        className="icon-btn-tiny"
                        onClick={() => onEditVillager(bay.id, idx)}
                        title="Edit villager & trades"
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        className="icon-btn-tiny danger"
                        onClick={() => onClearSlot(bay.id, idx)}
                        title="Clear slot"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
