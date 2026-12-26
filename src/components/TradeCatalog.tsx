import React, { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, GripVertical, Plus, Search, X } from 'lucide-react';
import { getEnchantmentRollOdds, MAX_ENCHANTMENTS, PROFESSIONS } from '../data/minecraftTrades';
import type { DragPayload, EnchantmentCategory, ProfessionId } from '../types';

interface TradeCatalogProps {
  placedEnchantmentIds: Set<string>;
  plannedEnchantmentIds: Set<string>;
  hiddenEnchantmentIds: Set<string>;
  onToggleHideEnchantment: (enchantmentId: string) => void;
  onQuickAdd: (payload: DragPayload) => void;
  onDragStartPayload: (e: React.DragEvent, payload: DragPayload) => void;
}

type CatalogTab = 'enchants' | 'trades' | 'professions';

const ENCHANT_CATEGORIES: ('All' | EnchantmentCategory)[] = [
  'All',
  'Universal',
  'Armor',
  'Weapon',
  'Tool',
  'Ranged',
  'Trident',
  'Fishing',
];

export const TradeCatalog: React.FC<TradeCatalogProps> = ({
  placedEnchantmentIds,
  plannedEnchantmentIds,
  hiddenEnchantmentIds,
  onToggleHideEnchantment,
  onQuickAdd,
  onDragStartPayload,
}) => {
  const [tab, setTab] = useState<CatalogTab>('enchants');
  const [query, setQuery] = useState('');
  const [enchantCategory, setEnchantCategory] = useState<'All' | EnchantmentCategory>('All');
  const [showHidden, setShowHidden] = useState(false);
  const [selectedProfession, setSelectedProfession] = useState<'all' | ProfessionId>('all');

  const q = query.trim().toLowerCase();

  const filteredEnchants = useMemo(() => {
    return MAX_ENCHANTMENTS.filter((ench) => {
      if (!showHidden && hiddenEnchantmentIds.has(ench.id)) return false;
      if (enchantCategory !== 'All' && ench.category !== enchantCategory) return false;
      if (!q) return true;
      return (
        ench.name.toLowerCase().includes(q) ||
        ench.appliesTo.toLowerCase().includes(q) ||
        ench.category.toLowerCase().includes(q) ||
        ench.keywords.some((k) => k.includes(q))
      );
    });
  }, [q, enchantCategory, showHidden, hiddenEnchantmentIds]);

  const filteredTrades = useMemo(() => {
    return PROFESSIONS.flatMap((prof) => {
      if (selectedProfession !== 'all' && prof.id !== selectedProfession) return [];
      return prof.trades
        .filter((trade) => {
          if (!q) return true;
          return (
            trade.name.toLowerCase().includes(q) ||
            prof.name.toLowerCase().includes(q) ||
            prof.workstation.toLowerCase().includes(q) ||
            trade.keywords.some((k) => k.includes(q))
          );
        })
        .map((trade) => ({ trade, prof }));
    });
  }, [q, selectedProfession]);

  const filteredProfessions = useMemo(() => {
    return PROFESSIONS.filter((prof) => {
      if (!q) return true;
      return (
        prof.name.toLowerCase().includes(q) ||
        prof.workstation.toLowerCase().includes(q) ||
        prof.trades.some((t) => t.name.toLowerCase().includes(q))
      );
    });
  }, [q]);

  return (
    <aside className="catalog-sidebar">
      <div className="catalog-header">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search enchants, trades, jobs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="tab-bar">
          <button
            type="button"
            className={`tab-btn ${tab === 'enchants' ? 'active' : ''}`}
            onClick={() => setTab('enchants')}
          >
            Max Enchants
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'trades' ? 'active' : ''}`}
            onClick={() => setTab('trades')}
          >
            All Trades
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'professions' ? 'active' : ''}`}
            onClick={() => setTab('professions')}
          >
            Professions
          </button>
        </div>

        {tab === 'enchants' && (
          <div className="filter-chips">
            {ENCHANT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${enchantCategory === cat ? 'active' : ''}`}
                onClick={() => setEnchantCategory(cat)}
              >
                {cat}
              </button>
            ))}
            {hiddenEnchantmentIds.size > 0 && (
              <button
                type="button"
                className={`chip ${showHidden ? 'active' : ''}`}
                onClick={() => setShowHidden((v) => !v)}
                title={showHidden ? 'Hide hidden enchantments' : 'Show hidden enchantments'}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {showHidden ? <Eye size={11} /> : <EyeOff size={11} />}
                Hidden ({hiddenEnchantmentIds.size})
              </button>
            )}
          </div>
        )}

        {tab === 'trades' && (
          <select
            className="form-select"
            value={selectedProfession}
            onChange={(e) => setSelectedProfession(e.target.value as 'all' | ProfessionId)}
          >
            <option value="all">All 13 Professions</option>
            {PROFESSIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.workstation})
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="catalog-list">
        <div className="catalog-hint">
          Drag any item into a swapper slot, or click <strong>+</strong> to add to next open slot.
        </div>

        {tab === 'enchants' &&
          filteredEnchants.map((ench) => {
            const isPlaced = placedEnchantmentIds.has(ench.id);
            const isPlanned = plannedEnchantmentIds.has(ench.id);
            const isHidden = hiddenEnchantmentIds.has(ench.id);
            const odds = getEnchantmentRollOdds(ench);
            const exclText = ench.exclusiveWith?.length
              ? `Excl: ${ench.exclusiveWith.join(', ')}`
              : null;
            const metaParts = [
              ench.appliesTo,
              `${ench.emeraldRange} Em`,
              `${odds.pct} roll`,
              ench.editionNote,
            ].filter(Boolean);
            const payload: DragPayload = {
              source: 'palette-enchantment',
              professionId: 'librarian',
              enchantment: ench,
            };

            return (
              <div
                key={ench.id}
                className="draggable-item"
                style={isHidden ? { opacity: 0.55 } : undefined}
                draggable
                onDragStart={(e) => onDragStartPayload(e, payload)}
                title={`Drag ${ench.name} (Librarian) to a slot · ${odds.pct} per Novice reroll (1 in ${odds.oneIn})`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <GripVertical size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <span className="trade-pair-icons" aria-hidden="true">
                    <img src="./mc-icons/emerald.png" alt="" className="mc-icon mc-icon-xs" />
                    <span className="trade-pair-arrow">→</span>
                    <img src="./mc-icons/enchanted_book.png" alt="" className="mc-icon mc-icon-xs" />
                  </span>
                  <div className="draggable-item-main">
                    <div className="draggable-item-title">
                      <span>{ench.name}</span>
                    </div>
                    <div className="draggable-item-sub" title={metaParts.join(' · ')}>
                      {metaParts.join(' · ')}
                    </div>
                    {exclText && (
                      <div
                        className="draggable-item-sub"
                        style={{ color: 'var(--accent-blue-bright)' }}
                        title={exclText}
                      >
                        {exclText}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                  {isPlaced ? (
                    <span className="badge badge-emerald" title="Placed in hall">
                      <Check size={10} /> Placed
                    </span>
                  ) : isPlanned ? (
                    <span className="badge badge-amber" title="Planned in hall">
                      Planned
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-sm btn-icon"
                    onClick={() => onToggleHideEnchantment(ench.id)}
                    title={isHidden ? `Unhide ${ench.name}` : `Hide ${ench.name}`}
                    aria-label={isHidden ? `Unhide ${ench.name}` : `Hide ${ench.name}`}
                  >
                    {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-icon"
                    onClick={() => onQuickAdd(payload)}
                    title="Quick add to next open slot"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            );
          })}

        {tab === 'trades' &&
          filteredTrades.map(({ trade, prof }) => {
            const payload: DragPayload = {
              source: 'palette-trade',
              professionId: prof.id,
              trade,
            };

            return (
              <div
                key={trade.id}
                className="draggable-item"
                draggable
                onDragStart={(e) => onDragStartPayload(e, payload)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <GripVertical size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <span className="trade-pair-icons" aria-hidden="true">
                    <img src={trade.inputIcon} alt="" className="mc-icon mc-icon-xs" />
                    <span className="trade-pair-arrow">→</span>
                    <img src={trade.outputIcon} alt="" className="mc-icon mc-icon-xs" />
                  </span>
                  <div className="draggable-item-main">
                    <div className="draggable-item-title">{trade.name}</div>
                    <div className="draggable-item-sub">
                      {prof.name} · {trade.tier} · {trade.cost} · {trade.rollOdds} roll
                    </div>
                    {trade.exclusiveWith?.length ? (
                      <div
                        className="draggable-item-sub"
                        style={{ color: 'var(--accent-blue-bright)' }}
                      >
                        Excl: {trade.exclusiveWith
                          .map((id) => prof.trades.find((item) => item.id === id)?.name ?? id)
                          .join(', ')}
                      </div>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-icon"
                  onClick={() => onQuickAdd(payload)}
                  title="Quick add to next open slot"
                >
                  <Plus size={13} />
                </button>
              </div>
            );
          })}

        {tab === 'professions' &&
          filteredProfessions.map((prof) => {
            const payload: DragPayload = {
              source: 'palette-profession',
              professionId: prof.id,
            };

            return (
              <div
                key={prof.id}
                className="draggable-item"
                draggable
                onDragStart={(e) => onDragStartPayload(e, payload)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <GripVertical size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <div
                    className="prof-avatar"
                    style={{ background: prof.bgTint, border: `1px solid ${prof.color}55` }}
                  >
                    <img src={prof.icon} alt={prof.name} className="mc-icon mc-icon-md" />
                  </div>
                  <div className="draggable-item-main">
                    <div className="draggable-item-title">{prof.name}</div>
                    <div className="draggable-item-sub">
                      Workstation: {prof.workstation} · {prof.trades.length} trades
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-icon"
                  onClick={() => onQuickAdd(payload)}
                  title="Quick add to next open slot"
                >
                  <Plus size={13} />
                </button>
              </div>
            );
          })}
      </div>
    </aside>
  );
};
