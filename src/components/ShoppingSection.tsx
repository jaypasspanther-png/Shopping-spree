import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  FolderPlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CategoryDef, DreamRoom, ItemPriority, ShoppingItem } from '../types/empire';
import { formatReadableDate, formatUGX, getItemLineTotal } from '../utils/formatters';
import { CategoryIcon, MediaThumbnail } from './BullEmblem';

interface ShoppingSectionProps {
  items: ShoppingItem[];
  categories: CategoryDef[];
  rooms: DreamRoom[];
  photoScale: 'compact' | 'standard' | 'large';
  mediaVersion: number;
  onChangePhotoScale: (scale: 'compact' | 'standard' | 'large') => void;
  onOpenAdd: () => void;
  onOpenEdit: (item: ShoppingItem) => void;
  onToggleBought: (id: string) => void;
  onUpdatePrice: (id: string, price: number | null) => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onDeleteItem: (item: ShoppingItem) => void;
  deletedBuffer: ShoppingItem | null;
  onUndoDelete: () => void;
  onCreateCategory: (name: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
}

type StatusFilter = 'all' | 'bought' | 'not-bought' | 'dream';
type SortMode = 'default' | 'alpha' | 'price-asc' | 'price-desc' | 'qty-desc' | 'date-desc';

export const ShoppingSection: React.FC<ShoppingSectionProps> = ({
  items,
  categories,
  rooms,
  photoScale,
  mediaVersion,
  onChangePhotoScale,
  onOpenAdd,
  onOpenEdit,
  onToggleBought,
  onUpdatePrice,
  onUpdateQuantity,
  onDeleteItem,
  deletedBuffer,
  onUndoDelete,
  onCreateCategory,
  onRenameCategory,
  onDeleteCategory,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ItemPriority>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<ShoppingItem | null>(null);

  const [showCatManager, setShowCatManager] = useState(false);
  const [newCatInput, setNewCatInput] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const roomMap = useMemo(() => new Map(rooms.map((r) => [r.id, r.name])), [rooms]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q) && !item.brandPreference.toLowerCase().includes(q)) {
        return false;
      }
      if (catFilter !== 'all' && item.categoryId !== catFilter) return false;
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
      if (statusFilter === 'bought' && !item.bought) return false;
      if (statusFilter === 'not-bought' && item.bought) return false;
      if (statusFilter === 'dream' && !item.isDreamItem && item.priority !== 'Dream') return false;
      return true;
    });

    if (sortMode === 'alpha') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => {
        const pa = getItemLineTotal(a);
        const pb = getItemLineTotal(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      });
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => {
        const pa = getItemLineTotal(a);
        const pb = getItemLineTotal(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      });
    }
    if (sortMode === 'qty-desc') {
      return [...list].sort((a, b) => b.quantity - a.quantity);
    }
    if (sortMode === 'date-desc') {
      return [...list].sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || ''));
    }
    return list;
  }, [items, search, catFilter, priorityFilter, statusFilter, sortMode]);

  const thumbSizeClass =
    photoScale === 'compact'
      ? 'w-9 h-9 rounded-md'
      : photoScale === 'large'
      ? 'w-16 h-16 rounded-xl'
      : 'w-12 h-12 rounded-lg';

  const startEditPrice = (item: ShoppingItem) => {
    setEditingPriceId(item.id);
    setPriceDraft(item.actualPrice === null ? '' : String(item.actualPrice));
  };

  const commitPrice = (id: string) => {
    const trimmed = priceDraft.trim();
    if (trimmed === '') {
      onUpdatePrice(id, null);
    } else {
      const val = Number(trimmed);
      if (!Number.isNaN(val) && val >= 0) {
        onUpdatePrice(id, val);
      }
    }
    setEditingPriceId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY SHOPPING LEDGER
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            BUILDING DREAMS, ONE PURCHASE AT A TIME. · Unpriced items remain &ldquo;Not Set&rdquo; until you enter an actual UGX quote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCatManager((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-black/60 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] min-h-[42px]"
          >
            <FolderPlus className="w-4 h-4 text-[var(--accent-gold)]" />
            Manage Categories
          </button>
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold hover:brightness-110 min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            ADD ITEM
          </button>
        </div>
      </div>

      {/* Undo Delete Banner */}
      {deletedBuffer && (
        <div className="luxury-card rounded-xl px-4 py-3 flex items-center justify-between gap-4 border-[var(--border-strong)]">
          <span className="text-xs sm:text-sm text-[var(--text-primary)]">
            Deleted <strong>{deletedBuffer.name}</strong> from your shopping list.
          </span>
          <button
            type="button"
            onClick={onUndoDelete}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-semibold hover:bg-[var(--accent-bright)] shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Undo Delete
          </button>
        </div>
      )}

      {/* Custom Category Manager Drawer */}
      {showCatManager && (
        <div className="luxury-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--accent-gold)]">
              Shopping Categories ({categories.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowCatManager(false)}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Close category manager"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newCatInput}
              onChange={(e) => setNewCatInput(e.target.value)}
              placeholder="Enter custom category name..."
              className="flex-1 rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                if (newCatInput.trim()) {
                  onCreateCategory(newCatInput.trim());
                  setNewCatInput('');
                }
              }}
              className="px-4 py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold min-h-[40px]"
            >
              Create Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-black/50 border border-[var(--border-subtle)] px-3 py-2"
              >
                {editingCatId === cat.id ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      className="flex-1 bg-black border border-[var(--border-strong)] rounded px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (editingCatName.trim()) {
                          onRenameCategory(cat.id, editingCatName.trim());
                        }
                        setEditingCatId(null);
                      }}
                      className="text-xs text-[var(--emerald-text)] font-semibold px-1.5"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 min-w-0">
                    <CategoryIcon iconName={cat.icon} className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {cat.name}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setEditingCatName(cat.name);
                    }}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-bright)]"
                    aria-label={`Rename ${cat.name}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {cat.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Combined Filter Toolbar */}
      <div className="luxury-card rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name or brand..."
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] pl-10 pr-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
          >
            <option value="all">All Categories ({items.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | ItemPriority)}
            aria-label="Filter by priority"
            className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Essential">Essential</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Dream">Dream</option>
          </select>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort items"
            className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
          >
            <option value="default">Sort: Default Order</option>
            <option value="alpha">Sort: Alphabetical (A–Z)</option>
            <option value="price-asc">Sort: Price (Low to High)</option>
            <option value="price-desc">Sort: Price (High to Low)</option>
            <option value="qty-desc">Sort: Quantity (High to Low)</option>
            <option value="date-desc">Sort: Purchase Date (Newest)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-black/70 border border-[var(--border-subtle)]">
            {(
              [
                { id: 'all', label: 'Show All' },
                { id: 'bought', label: 'Show Bought' },
                { id: 'not-bought', label: 'Show Not Bought' },
                { id: 'dream', label: 'Show Dream Items' },
              ] as { id: StatusFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-[var(--accent-gold)] text-black font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>Photo size:</span>
            {(['compact', 'standard', 'large'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangePhotoScale(sz)}
                className={`px-2.5 py-1 rounded border text-[11px] capitalize ${
                  photoScale === sz
                    ? 'border-[var(--accent-bright)] text-[var(--accent-bright)] bg-black/70'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] px-1">
        <span>
          Showing <strong className="text-[var(--text-primary)]">{filteredItems.length}</strong> of {items.length} items
        </span>
        <span>Tap any price cell to enter or edit UGX value anytime</span>
      </div>

      {/* Empty Filtered State */}
      {filteredItems.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg text-[var(--accent-gold)]">No Matching Items Found</p>
          <p className="text-sm text-[var(--text-secondary)]">
            Try clearing your search or status filter, or add a new item to your empire list.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCatFilter('all');
              setPriorityFilter('all');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--accent-bright)]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop 7-Column Luxury Table */}
          <div className="hidden lg:block luxury-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-black/70 text-[11px] font-semibold text-[var(--accent-gold)] tracking-wider uppercase">
                    <th className="py-3.5 px-4 w-14">S/N</th>
                    <th className="py-3.5 px-3 w-20">Photo</th>
                    <th className="py-3.5 px-4">Item Name</th>
                    <th className="py-3.5 px-4">Category / Room</th>
                    <th className="py-3.5 px-4 w-28">Quantity</th>
                    <th className="py-3.5 px-4 w-56">Actual Price (UGX)</th>
                    <th className="py-3.5 px-4 w-56 text-right">Bought? / Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredItems.map((item, idx) => {
                    const cat = catMap.get(item.categoryId);
                    const roomName = item.houseRoomId ? roomMap.get(item.houseRoomId) : undefined;
                    const lineTotal = getItemLineTotal(item);
                    const isEditingPrice = editingPriceId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          item.bought
                            ? 'bg-gradient-to-r from-[#1B5E20]/35 via-[#1B5E20]/20 to-[#D4AF37]/15'
                            : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono-num text-xs text-[var(--text-muted)]">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-3">
                          <MediaThumbnail
                            photoKey={item.photoKey}
                            alt={item.name}
                            iconName={cat?.icon ?? 'Sparkles'}
                            className={thumbSizeClass}
                            mediaVersion={mediaVersion}
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-[var(--text-primary)]">
                                {item.name}
                              </span>
                              {item.bought && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-[#1B5E20] text-[#FFD700] border border-[#D4AF37]/60">
                                  BOUGHT
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">
                              {item.priority}
                              {item.brandPreference ? ` · ${item.brandPreference}` : ''}
                              {item.purchaseDate ? ` · Bought ${formatReadableDate(item.purchaseDate)}` : ''}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <CategoryIcon iconName={cat?.icon ?? 'Sparkles'} className="w-4 h-4 shrink-0" />
                            <div className="text-xs">
                              <div className="text-[var(--text-primary)] font-medium">
                                {cat?.name ?? 'Other'}
                              </div>
                              {roomName && (
                                <div className="text-[var(--text-muted)]">{roomName}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            aria-label={`Quantity for ${item.name}`}
                            onChange={(e) =>
                              onUpdateQuantity(item.id, Math.max(1, parseInt(e.target.value, 10) || 1))
                            }
                            className="w-16 rounded bg-black/70 border border-[var(--border-subtle)] px-2 py-1 text-xs font-mono-num text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                autoFocus
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitPrice(item.id);
                                  if (e.key === 'Escape') setEditingPriceId(null);
                                }}
                                placeholder="Unit price UGX"
                                className="w-32 rounded bg-black border border-[var(--accent-bright)] px-2.5 py-1 text-xs font-mono-num text-[var(--text-primary)] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => commitPrice(item.id)}
                                className="p-1.5 rounded bg-[var(--accent-gold)] text-black"
                                aria-label="Save price"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditPrice(item)}
                              className="text-left group"
                            >
                              <div
                                className={`font-mono-num text-xs font-semibold ${
                                  item.actualPrice === null
                                    ? 'text-[var(--text-muted)] italic group-hover:text-[var(--accent-gold)]'
                                    : 'text-[var(--accent-bright)]'
                                }`}
                              >
                                {lineTotal === null ? 'Not Set' : formatUGX(lineTotal)}
                              </div>
                              {item.quantity > 1 && item.actualPrice !== null && (
                                <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                                  {item.quantity} × {formatUGX(item.actualPrice)}
                                </div>
                              )}
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleBought(item.id)}
                              aria-pressed={item.bought}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors min-h-[36px] ${
                                item.bought
                                  ? 'bg-[#1B5E20] border-[#D4AF37] text-[#FFD700]'
                                  : 'bg-black/70 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                  item.bought
                                    ? 'bg-[#FFD700] border-[#FFD700] text-black'
                                    : 'border-[var(--text-muted)]'
                                }`}
                              >
                                {item.bought && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              {item.bought ? 'Bought' : 'Mark Bought'}
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenEdit(item)}
                              aria-label={`Edit ${item.name}`}
                              className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-bright)] hover:border-[var(--border-strong)]"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setConfirmDeleteItem(item)}
                              aria-label={`Delete ${item.name}`}
                              className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-400 hover:border-red-500/50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Touch-Friendly Cards */}
          <div className="lg:hidden space-y-3">
            {filteredItems.map((item, idx) => {
              const cat = catMap.get(item.categoryId);
              const lineTotal = getItemLineTotal(item);
              const isEditingPrice = editingPriceId === item.id;

              return (
                <div
                  key={item.id}
                  className={`luxury-card rounded-2xl p-4 space-y-3 ${
                    item.bought
                      ? 'border-[#D4AF37] bg-gradient-to-br from-[#1B5E20]/35 via-[#111111] to-[#D4AF37]/15'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <MediaThumbnail
                      photoKey={item.photoKey}
                      alt={item.name}
                      iconName={cat?.icon ?? 'Sparkles'}
                      className={thumbSizeClass}
                      mediaVersion={mediaVersion}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                          #{idx + 1} · {cat?.name ?? 'Other'}
                        </span>
                        {item.bought && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1B5E20] text-[#FFD700] border border-[#D4AF37]/60">
                            BOUGHT
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-base text-[var(--text-primary)] truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.priority}
                        {item.purchaseDate ? ` · Bought ${formatReadableDate(item.purchaseDate)}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)] items-center">
                    <div>
                      <span className="block text-[11px] text-[var(--text-muted)] mb-1">Quantity</span>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          onUpdateQuantity(item.id, Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-20 rounded-lg bg-black/70 border border-[var(--border-subtle)] px-2.5 py-1.5 text-sm font-mono-num text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] text-[var(--text-muted)] mb-1">
                        Total Price (UGX)
                      </span>
                      {isEditingPrice ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            autoFocus
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            className="w-full rounded-lg bg-black border border-[var(--accent-bright)] px-2 py-1.5 text-xs font-mono-num"
                          />
                          <button
                            type="button"
                            onClick={() => commitPrice(item.id)}
                            className="p-2 rounded-lg bg-[var(--accent-gold)] text-black"
                            aria-label="Save price"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditPrice(item)}
                          className={`font-mono-num text-sm font-semibold text-left ${
                            lineTotal === null ? 'text-[var(--text-muted)] italic' : 'text-[var(--accent-bright)]'
                          }`}
                        >
                          {lineTotal === null ? 'Not Set (Tap to set)' : formatUGX(lineTotal)}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onToggleBought(item.id)}
                      className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-2 ${
                        item.bought
                          ? 'bg-[#1B5E20] border-[#D4AF37] text-[#FFD700]'
                          : 'bg-black/70 border-[var(--border-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      {item.bought ? 'BOUGHT' : 'Mark Bought'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEdit(item)}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
                      aria-label={`Edit ${item.name}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(item)}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] flex items-center justify-center text-red-400"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="luxury-card w-full max-w-sm rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
              Confirm Deletion
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Remove <strong>{confirmDeleteItem.name}</strong> from your shopping ledger? You can still undo immediately afterward.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(confirmDeleteItem);
                  setConfirmDeleteItem(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-500 min-h-[40px]"
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
