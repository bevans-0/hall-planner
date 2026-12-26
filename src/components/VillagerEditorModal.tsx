import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { getEnchantmentRollOdds, MAX_ENCHANTMENTS, PROFESSION_MAP, PROFESSIONS } from '../data/minecraftTrades';
import type { PlannedTrade, ProfessionId, VillagerAssignment } from '../types';
import { getTradeConflictReason, uid } from '../utils/hallHelpers';

interface VillagerEditorModalProps {
  villager: VillagerAssignment;
  bayName: string;
  slotIndex: number;
  onSave: (updated: VillagerAssignment) => void;
  onClose: () => void;
}

export const VillagerEditorModal: React.FC<VillagerEditorModalProps> = ({
  villager,
  bayName,
  slotIndex,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<VillagerAssignment>(() => ({
    ...villager,
    trades: villager.trades.map((t) => ({ ...t })),
  }));
  const [tradeSearch, setTradeSearch] = useState('');

  const prof = PROFESSION_MAP[draft.professionId];

  const availableOptions = useMemo(() => {
    const q = tradeSearch.trim().toLowerCase();
    if (draft.professionId === 'librarian') {
      const enchants = MAX_ENCHANTMENTS.filter(
        (e) =>
          !q ||
          e.name.toLowerCase().includes(q) ||
          e.keywords.some((k) => k.includes(q))
      ).map((e) => {
        const odds = getEnchantmentRollOdds(e);
        return {
          key: `ench-${e.id}`,
          label: e.name,
          kind: 'enchantment' as const,
          refId: e.id,
          priceNote: `${e.emeraldRange === 'Loot Only' ? 'Loot' : `${e.emeraldRange} Em`} · ${odds.pct}`,
          inputIcon: './mc-icons/emerald.png',
          outputIcon: './mc-icons/enchanted_book.png',
        };
      });
      const libTrades = prof.trades
        .filter((t) => !q || t.name.toLowerCase().includes(q))
        .map((t) => ({
          key: `tr-${t.id}`,
          label: t.name,
          kind: 'trade' as const,
          refId: t.id,
          priceNote: `${t.cost} · ${t.rollOdds}`,
          inputIcon: t.inputIcon,
          outputIcon: t.outputIcon,
        }));
      return [...enchants, ...libTrades];
    }

    return prof.trades
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.includes(q))
      )
      .map((t) => ({
        key: `tr-${t.id}`,
        label: t.name,
        kind: 'trade' as const,
        refId: t.id,
        priceNote: `${t.tier} · ${t.cost} · ${t.rollOdds}`,
        inputIcon: t.inputIcon,
        outputIcon: t.outputIcon,
      }));
  }, [draft.professionId, prof.trades, tradeSearch]);

  const addTrade = (opt: {
    label: string;
    kind: 'enchantment' | 'trade';
    refId: string;
    priceNote: string;
    inputIcon: string;
    outputIcon: string;
  }) => {
    if (draft.trades.some((t) => t.refId === opt.refId && t.label === opt.label)) return;
    const nextTrade: PlannedTrade = {
      id: uid('tr'),
      label: opt.label,
      kind: opt.kind,
      refId: opt.refId,
      priceNote: opt.priceNote,
      inputIcon: opt.inputIcon,
      outputIcon: opt.outputIcon,
    };
    setDraft((prev) => ({
      ...prev,
      trades: [...prev.trades, nextTrade],
    }));
  };

  const removeTrade = (tradeId: string) => {
    setDraft((prev) => ({
      ...prev,
      trades: prev.trades.filter((t) => t.id !== tradeId),
    }));
  };

  const updateTradePrice = (tradeId: string, priceNote: string) => {
    setDraft((prev) => ({
      ...prev,
      trades: prev.trades.map((t) => (t.id === tradeId ? { ...t, priceNote } : t)),
    }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Edit Villager · {bayName} (Slot {slotIndex + 1})
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <img src={prof.icon} alt={prof.name} className="mc-icon mc-icon-xs" />
              <span>{prof.name} ({prof.workstation})</span>
            </div>
          </div>
          <button type="button" className="btn btn-sm btn-icon" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Villager Label / Nickname</label>
              <input
                type="text"
                className="form-input"
                value={draft.nickname}
                onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Profession</label>
              <select
                className="form-select"
                value={draft.professionId}
                onChange={(e) =>
                  setDraft({ ...draft, professionId: e.target.value as ProfessionId })
                }
              >
                {PROFESSIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.workstation})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
              <input
                type="checkbox"
                checked={draft.placed}
                onChange={(e) => setDraft({ ...draft, placed: e.target.checked })}
              />
              <span>Placed in world</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
              <input
                type="checkbox"
                checked={draft.cured}
                onChange={(e) => setDraft({ ...draft, cured: e.target.checked })}
              />
              <span>Zombified & Cured (discount)</span>
            </label>
          </div>

          <div className="form-field">
            <label className="form-label">Pinned Trades ({draft.trades.length})</label>
            {draft.trades.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                No trades pinned yet. Add from the list below.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {draft.trades.map((tr) => (
                  <div
                    key={tr.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: 'var(--bg-card)',
                      padding: '6px 10px',
                      borderRadius: 6,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span className="trade-pair-icons" aria-hidden="true">
                      <img src={tr.inputIcon ?? './mc-icons/emerald.png'} alt="" className="mc-icon mc-icon-xs" />
                      <span className="trade-pair-arrow">→</span>
                      <img src={tr.outputIcon ?? prof.icon} alt="" className="mc-icon mc-icon-xs" />
                    </span>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{tr.label}</span>
                    <input
                      type="text"
                      className="form-input"
                      style={{ width: 130, padding: '4px 8px', fontSize: 12 }}
                      placeholder="Price note"
                      value={tr.priceNote ?? ''}
                      onChange={(e) => updateTradePrice(tr.id, e.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-btn-tiny danger"
                      onClick={() => removeTrade(tr.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">
              Add {draft.professionId === 'librarian' ? 'Enchantments or Trades' : `${prof.name} Trades`}
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Filter available trades..."
              value={tradeSearch}
              onChange={(e) => setTradeSearch(e.target.value)}
            />
            <div
              style={{
                maxHeight: 190,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                marginTop: 4,
                paddingRight: 4,
              }}
            >
              {availableOptions.map((opt) => {
                const conflictReason = getTradeConflictReason(
                  draft.professionId,
                  draft.trades,
                  opt
                );
                const already = conflictReason === 'Already on this villager';
                const blocked = Boolean(conflictReason);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={blocked}
                    onClick={() => addTrade(opt)}
                    className="draggable-item"
                    title={conflictReason ?? `Add ${opt.label}`}
                    style={{
                      cursor: blocked ? 'not-allowed' : 'pointer',
                      opacity: blocked ? 0.45 : 1,
                      padding: '6px 10px',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="trade-pair-icons" aria-hidden="true">
                        <img src={opt.inputIcon} alt="" className="mc-icon mc-icon-xs" />
                        <span className="trade-pair-arrow">→</span>
                        <img src={opt.outputIcon} alt="" className="mc-icon mc-icon-xs" />
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>{opt.label}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      {conflictReason && !already ? (
                        <span style={{ color: 'var(--accent-amber)', fontSize: 10.5 }}>
                          {conflictReason}
                        </span>
                      ) : (
                        opt.priceNote
                      )}
                      {already ? <Check size={13} color="var(--accent-emerald)" /> : !blocked ? <Plus size={13} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSave(draft)}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
