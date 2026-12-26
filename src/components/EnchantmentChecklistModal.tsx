import React, { useState } from 'react';
import { Check, Eye, EyeOff, Plus, X } from 'lucide-react';
import { getEnchantmentRollOdds, MAX_ENCHANTMENTS } from '../data/minecraftTrades';
import type { DragPayload } from '../types';

interface EnchantmentChecklistModalProps {
  placedEnchantmentIds: Set<string>;
  plannedEnchantmentIds: Set<string>;
  hiddenEnchantmentIds: Set<string>;
  onToggleHideEnchantment: (enchantmentId: string) => void;
  onQuickAddEnchantment: (payload: DragPayload) => void;
  onClose: () => void;
}

export const EnchantmentChecklistModal: React.FC<EnchantmentChecklistModalProps> = ({
  placedEnchantmentIds,
  plannedEnchantmentIds,
  hiddenEnchantmentIds,
  onToggleHideEnchantment,
  onQuickAddEnchantment,
  onClose,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'missing' | 'placed' | 'hidden'>('all');

  const visibleEnchants = MAX_ENCHANTMENTS.filter((e) => !hiddenEnchantmentIds.has(e.id));

  const items = MAX_ENCHANTMENTS.filter((e) => {
    const isHidden = hiddenEnchantmentIds.has(e.id);
    if (statusFilter === 'hidden') return isHidden;
    if (isHidden) return false;
    const isPlaced = placedEnchantmentIds.has(e.id);
    const isPlanned = plannedEnchantmentIds.has(e.id);
    if (statusFilter === 'missing') return !isPlaced && !isPlanned;
    if (statusFilter === 'placed') return isPlaced;
    return true;
  });

  const totalLib = visibleEnchants.length;
  const coveredLib = visibleEnchants.filter(
    (e) => placedEnchantmentIds.has(e.id) || plannedEnchantmentIds.has(e.id)
  ).length;
  const placedLib = visibleEnchants.filter(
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
              {hiddenEnchantmentIds.size > 0 ? ` · ${hiddenEnchantmentIds.size} hidden` : ''}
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
                All ({visibleEnchants.length})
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
              <button
                type="button"
                className={`chip ${statusFilter === 'hidden' ? 'active' : ''}`}
                onClick={() => setStatusFilter('hidden')}
              >
                Hidden ({hiddenEnchantmentIds.size})
              </button>
            </div>
          </div>

          <div className="checklist-grid">
            {items.map((ench) => {
              const isPlaced = placedEnchantmentIds.has(ench.id);
              const isPlanned = plannedEnchantmentIds.has(ench.id);
              const isHidden = hiddenEnchantmentIds.has(ench.id);
              const odds = getEnchantmentRollOdds(ench);

              return (
                <div
                  key={ench.id}
                  className={`checklist-item ${
                    isPlaced ? 'is-placed' : isPlanned ? 'is-planned' : ''
                  }`}
                  style={isHidden ? { opacity: 0.6 } : undefined}
                  title={`${odds.pct} per Novice reroll (1 in ${odds.oneIn})${
                    ench.exclusiveWith?.length ? ` · Exclusive with ${ench.exclusiveWith.join(', ')}` : ''
                  }`}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ench.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                      {ench.category} · {odds.pct} roll{ench.editionNote ? ` · ${ench.editionNote}` : ''}
                    </div>
                    {ench.exclusiveWith?.length ? (
                      <div
                        style={{
                          fontSize: 10.5,
                          color: 'var(--accent-blue-bright)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        Excl: {ench.exclusiveWith.join(', ')}
                      </div>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                    {isPlaced ? (
                      <span className="badge badge-emerald">
                        <Check size={10} /> Placed
                      </span>
                    ) : isPlanned ? (
                      <span className="badge badge-amber">Planned</span>
                    ) : !isHidden ? (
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
                    ) : null}

                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      title={isHidden ? `Unhide ${ench.name}` : `Hide ${ench.name}`}
                      aria-label={isHidden ? `Unhide ${ench.name}` : `Hide ${ench.name}`}
                      onClick={() => onToggleHideEnchantment(ench.id)}
                    >
                      {isHidden ? <Eye size={12} /> : <EyeOff size={12} />}
                    </button>
                  </div>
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
