import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { MAX_ENCHANTMENTS } from '../data/minecraftTrades';
import type { DragPayload } from '../types';

interface EnchantmentChecklistModalProps {
  placedEnchantmentIds: Set<string>;
  plannedEnchantmentIds: Set<string>;
  onQuickAddEnchantment: (payload: DragPayload) => void;
  onClose: () => void;
}

export const EnchantmentChecklistModal: React.FC<EnchantmentChecklistModalProps> = ({
  placedEnchantmentIds,
  plannedEnchantmentIds,
  onQuickAddEnchantment,
  onClose,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'missing' | 'placed'>('all');

  const items = MAX_ENCHANTMENTS.filter((e) => {
    const isPlaced = placedEnchantmentIds.has(e.id);
    const isPlanned = plannedEnchantmentIds.has(e.id);
    if (statusFilter === 'missing') return !isPlaced && !isPlanned;
    if (statusFilter === 'placed') return isPlaced;
    return true;
  });

  const totalLib = MAX_ENCHANTMENTS.length;
  const coveredLib = MAX_ENCHANTMENTS.filter(
    (e) => placedEnchantmentIds.has(e.id) || plannedEnchantmentIds.has(e.id)
  ).length;
  const placedLib = MAX_ENCHANTMENTS.filter(
    (e) => placedEnchantmentIds.has(e.id)
  ).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ width: 'min(820px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Max Enchantments Coverage Checklist
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Vanilla Librarian max enchants: <strong>{placedLib}</strong> placed ·{' '}
              <strong>{coveredLib}</strong>/{totalLib} planned
            </div>
          </div>
          <button type="button" className="btn btn-sm btn-icon" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div className="filter-chips">
              <button
                type="button"
                className={`chip ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All ({items.length})
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'missing' ? 'active' : ''}`}
                onClick={() => setStatusFilter('missing')}
              >
                Missing from Hall
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'placed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('placed')}
              >
                Placed
              </button>
            </div>
          </div>

          <div className="checklist-grid">
            {items.map((ench) => {
              const isPlaced = placedEnchantmentIds.has(ench.id);
              const isPlanned = plannedEnchantmentIds.has(ench.id);

              return (
                <div
                  key={ench.id}
                  className={`checklist-item ${
                    isPlaced ? 'is-placed' : isPlanned ? 'is-planned' : ''
                  }`}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ench.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                      {ench.category} · {ench.appliesTo}
                    </div>
                  </div>

                  {isPlaced ? (
                    <span className="badge badge-emerald">
                      <Check size={10} /> Placed
                    </span>
                  ) : isPlanned ? (
                    <span className="badge badge-amber">Planned</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      title={`Add ${ench.name} to next open slot`}
                      onClick={() =>
                        onQuickAddEnchantment({
                          source: 'palette-enchantment',
                          professionId: 'librarian',
                          enchantment: ench,
                        })
                      }
                    >
                      <Plus size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
