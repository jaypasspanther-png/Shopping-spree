import React, { useMemo, useState } from 'react';
import { Check, Home, Plus, Trash2 } from 'lucide-react';
import { DreamRoom, ShoppingItem } from '../types/empire';
import { formatUGX, getItemLineTotal } from '../utils/formatters';

interface DreamHouseSectionProps {
  rooms: DreamRoom[];
  items: ShoppingItem[];
  onAddRoom: (name: string, description: string) => void;
  onDeleteRoom: (roomId: string) => void;
  onToggleBought: (itemId: string) => void;
  onOpenEditItem: (item: ShoppingItem) => void;
}

export const DreamHouseSection: React.FC<DreamHouseSectionProps> = ({
  rooms,
  items,
  onAddRoom,
  onDeleteRoom,
  onToggleBought,
  onOpenEditItem,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id ?? '');
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');

  // Each item has at most one houseRoomId, guaranteeing zero double-counting across rooms
  const roomStats = useMemo(() => {
    return rooms.map((room) => {
      const roomItems = items.filter((it) => it.houseRoomId === room.id);
      const boughtCount = roomItems.filter((it) => it.bought).length;
      const totalCount = roomItems.length;
      const remainingCount = totalCount - boughtCount;
      const recordedTotalCost = roomItems.reduce((acc, it) => acc + (getItemLineTotal(it) ?? 0), 0);
      const unpricedCount = roomItems.filter((it) => it.actualPrice === null).length;
      const pct = totalCount === 0 ? 0 : Math.round((boughtCount / totalCount) * 100);
      return {
        room,
        roomItems,
        totalCount,
        boughtCount,
        remainingCount,
        recordedTotalCost,
        unpricedCount,
        pct,
      };
    });
  }, [rooms, items]);

  const activeStat = roomStats.find((s) => s.room.id === selectedRoomId) ?? roomStats[0];

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    onAddRoom(roomName.trim(), roomDesc.trim());
    setRoomName('');
    setRoomDesc('');
    setShowAddRoom(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY DREAM HOUSE
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Organized room by room with zero double-counting across shared purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddRoom((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold hover:bg-[var(--accent-bright)] min-h-[42px] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Custom Room
        </button>
      </div>

      {showAddRoom && (
        <form onSubmit={handleCreateRoom} className="luxury-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Room Name *</label>
            <input
              type="text"
              required
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="e.g., Home Gym / Rooftop"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Description</label>
            <input
              type="text"
              value={roomDesc}
              onChange={(e) => setRoomDesc(e.target.value)}
              placeholder="Purpose & finish style"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold">
              Save Room
            </button>
            <button
              type="button"
              onClick={() => setShowAddRoom(false)}
              className="px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Room Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {roomStats.map((stat) => {
          const isSelected = activeStat?.room.id === stat.room.id;
          return (
            <div
              key={stat.room.id}
              onClick={() => setSelectedRoomId(stat.room.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedRoomId(stat.room.id);
                }
              }}
              className={`luxury-card luxury-card-hover rounded-2xl p-5 cursor-pointer space-y-4 ${
                isSelected ? 'border-[var(--accent-bright)]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-black/60 border border-[var(--border-subtle)] flex items-center justify-center">
                    <Home className="w-4 h-4 text-[var(--accent-bright)]" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--accent-bright)]">
                      {stat.room.name}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                      {stat.room.description || 'Custom room'}
                    </p>
                  </div>
                </div>
                {stat.room.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRoom(stat.room.id);
                    }}
                    className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                    aria-label={`Remove ${stat.room.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-2 border-y border-[var(--border-subtle)]">
                <div>
                  <div className="font-mono-num text-base font-semibold text-[var(--text-primary)]">
                    {stat.totalCount}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Total</div>
                </div>
                <div>
                  <div className="font-mono-num text-base font-semibold text-[var(--emerald-text)]">
                    {stat.boughtCount}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Bought</div>
                </div>
                <div>
                  <div className="font-mono-num text-base font-semibold text-[var(--accent-gold)]">
                    {stat.remainingCount}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">Remaining</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Recorded Cost</span>
                  <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                    {stat.recordedTotalCost > 0 ? formatUGX(stat.recordedTotalCost) : 'Not Set'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Completion</span>
                  <span className="font-mono-num font-semibold text-[var(--accent-bright)]">
                    {stat.pct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-black/70 border border-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1B5E20] via-[#D4AF37] to-[#FFD700]"
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Room Item Roster */}
      {activeStat && (
        <div className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
                {activeStat.room.name} Items ({activeStat.totalCount})
              </h3>
              {activeStat.unpricedCount > 0 && (
                <p className="text-xs text-[var(--text-muted)]">
                  {activeStat.unpricedCount} item(s) still have unrecorded (&ldquo;Not Set&rdquo;) prices.
                </p>
              )}
            </div>
          </div>

          {activeStat.roomItems.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4">
              No items assigned to this room yet. Edit any item or add a new item and choose &ldquo;{activeStat.room.name}&rdquo; as its room.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {activeStat.roomItems.map((it) => {
                const lineTotal = getItemLineTotal(it);
                return (
                  <div key={it.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[var(--text-primary)]">{it.name}</span>
                        {it.bought && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1B5E20] text-[#FFD700]">
                            BOUGHT
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono-num text-[var(--text-muted)]">
                        Qty {it.quantity} · {lineTotal === null ? 'Price Not Set' : formatUGX(lineTotal)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleBought(it.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border min-h-[38px] ${
                          it.bought
                            ? 'bg-[#1B5E20] border-[#D4AF37] text-[#FFD700]'
                            : 'bg-black/60 border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {it.bought ? 'Bought' : 'Mark Bought'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEditItem(it)}
                        className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent-bright)] min-h-[38px]"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
