import React, { useEffect, useState } from 'react';
import { FolderPlus, ImagePlus, Receipt, X } from 'lucide-react';
import { CategoryDef, DreamRoom, ItemPriority, ShoppingItem } from '../types/empire';
import { todayISO, uid } from '../utils/formatters';
import { compressImageFile, getMediaDataUrl, saveMediaDataUrl } from '../utils/storage';

interface ItemModalProps {
  isOpen: boolean;
  editingItem: ShoppingItem | null;
  categories: CategoryDef[];
  rooms: DreamRoom[];
  onClose: () => void;
  onSaveItem: (item: ShoppingItem, isNew: boolean) => void;
  onCreateCategory: (name: string) => CategoryDef;
}

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  editingItem,
  categories,
  rooms,
  onClose,
  onSaveItem,
  onCreateCategory,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [houseRoomId, setHouseRoomId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [actualPrice, setActualPrice] = useState('');
  const [priority, setPriority] = useState<ItemPriority>('Medium');
  const [brandPreference, setBrandPreference] = useState('');
  const [purchaseLocation, setPurchaseLocation] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [warrantyInfo, setWarrantyInfo] = useState('');
  const [isDreamItem, setIsDreamItem] = useState(false);

  const [photoKey, setPhotoKey] = useState<string | undefined>(undefined);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [receiptKey, setReceiptKey] = useState<string | undefined>(undefined);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const [newCatOpen, setNewCatOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setNewCatOpen(false);
    setNewCatName('');

    if (editingItem) {
      setName(editingItem.name);
      setCategoryId(editingItem.categoryId);
      setHouseRoomId(editingItem.houseRoomId ?? '');
      setQuantity(String(editingItem.quantity ?? 1));
      setActualPrice(
        editingItem.actualPrice === null || editingItem.actualPrice === undefined
          ? ''
          : String(editingItem.actualPrice)
      );
      setPriority(editingItem.priority ?? 'Medium');
      setBrandPreference(editingItem.brandPreference ?? '');
      setPurchaseLocation(editingItem.purchaseLocation ?? '');
      setPurchaseDate(editingItem.purchaseDate ?? '');
      setDescription(editingItem.description ?? '');
      setNotes(editingItem.notes ?? '');
      setWarrantyInfo(editingItem.warrantyInfo ?? '');
      setIsDreamItem(Boolean(editingItem.isDreamItem));
      setPhotoKey(editingItem.photoKey);
      setReceiptKey(editingItem.receiptKey);

      if (editingItem.photoKey) {
        getMediaDataUrl(editingItem.photoKey).then(setPhotoPreview);
      } else {
        setPhotoPreview(null);
      }
      if (editingItem.receiptKey) {
        getMediaDataUrl(editingItem.receiptKey).then(setReceiptPreview);
      } else {
        setReceiptPreview(null);
      }
    } else {
      const defaultCat = categories[0]?.id ?? '';
      const matchedCat = categories.find((c) => c.id === defaultCat);
      setName('');
      setCategoryId(defaultCat);
      setHouseRoomId(matchedCat?.defaultRoomId ?? '');
      setQuantity('1');
      setActualPrice('');
      setPriority('Medium');
      setBrandPreference('');
      setPurchaseLocation('');
      setPurchaseDate('');
      setDescription('');
      setNotes('');
      setWarrantyInfo('');
      setIsDreamItem(false);
      setPhotoKey(undefined);
      setPhotoPreview(null);
      setReceiptKey(undefined);
      setReceiptPreview(null);
    }
  }, [isOpen, editingItem, categories]);

  if (!isOpen) return null;

  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    const cat = categories.find((c) => c.id === newCatId);
    if (cat?.defaultRoomId && !houseRoomId) {
      setHouseRoomId(cat.defaultRoomId);
    }
  };

  const handleUploadImage = async (
    file: File | undefined,
    kind: 'photo' | 'receipt'
  ) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      const key = uid(kind === 'photo' ? 'item_photo' : 'item_receipt');
      await saveMediaDataUrl(key, compressed);
      if (kind === 'photo') {
        setPhotoKey(key);
        setPhotoPreview(compressed);
      } else {
        setReceiptKey(key);
        setReceiptPreview(compressed);
      }
    } catch {
      setError('Unable to process selected image. Please try a JPG or PNG file.');
    } finally {
      setUploading(false);
    }
  };

  const handleQuickCreateCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    const created = onCreateCategory(trimmed);
    setCategoryId(created.id);
    setNewCatName('');
    setNewCatOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Item Name is mandatory.');
      return;
    }
    if (!categoryId) {
      setError('Category is mandatory.');
      return;
    }
    const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
    let parsedPrice: number | null = null;
    if (actualPrice.trim() !== '') {
      const n = Number(actualPrice.trim());
      if (Number.isNaN(n) || n < 0) {
        setError('Actual Price (UGX) must be 0 or higher, or left empty.');
        return;
      }
      parsedPrice = n;
    }

    const now = new Date().toISOString();
    const item: ShoppingItem = {
      id: editingItem?.id ?? uid('item'),
      name: trimmedName,
      categoryId,
      houseRoomId: houseRoomId || undefined,
      quantity: parsedQty,
      actualPrice: parsedPrice,
      bought: editingItem?.bought ?? false,
      priority,
      brandPreference: brandPreference.trim(),
      purchaseLocation: purchaseLocation.trim(),
      purchaseDate: editingItem?.bought && !purchaseDate ? todayISO() : purchaseDate,
      description: description.trim(),
      notes: notes.trim(),
      warrantyInfo: warrantyInfo.trim(),
      photoKey,
      receiptKey,
      isDreamItem,
      createdAt: editingItem?.createdAt ?? now,
      updatedAt: now,
    };

    onSaveItem(item, !editingItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
      <div className="luxury-card w-full max-w-2xl rounded-2xl p-5 sm:p-7 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--accent-bright)]">
              {editingItem ? 'Edit Empire Item' : 'Add New Empire Item'}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Only Item Name and Category are required. Price is optional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Item Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Solar Inverter 5kVA"
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setNewCatOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-gold)] hover:text-[var(--accent-bright)]"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  New Category
                </button>
              </div>
              <select
                required
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              {newCatOpen && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Custom category name"
                    className="flex-1 rounded-lg bg-black/80 border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={handleQuickCreateCategory}
                    className="px-3 py-1.5 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Dream House Room (Optional)
              </label>
              <select
                value={houseRoomId}
                onChange={(e) => setHouseRoomId(e.target.value)}
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              >
                <option value="">None / Garage / General</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-mono-num text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Actual Unit Price (UGX — Optional)
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={actualPrice}
                onChange={(e) => setActualPrice(e.target.value)}
                placeholder="Leave blank if unknown (Not Set)"
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-mono-num text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ItemPriority)}
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              >
                <option value="Essential">Essential</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Dream">Dream</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Brand Preference
              </label>
              <input
                type="text"
                value={brandPreference}
                onChange={(e) => setBrandPreference(e.target.value)}
                placeholder="e.g., Samsung, LG, Toyota"
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Purchase Location / Shop
              </label>
              <input
                type="text"
                value={purchaseLocation}
                onChange={(e) => setPurchaseLocation(e.target.value)}
                placeholder="e.g., Kampala Showroom"
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-mono-num text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Warranty Information
              </label>
              <input
                type="text"
                value={warrantyInfo}
                onChange={(e) => setWarrantyInfo(e.target.value)}
                placeholder="e.g., 2 Years Manufacturer Warranty"
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Product Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specifications, dimensions, finish..."
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Personal Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reminders, shop contacts, delivery notes..."
                className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>

            {/* Product Photograph & Receipt Upload */}
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Product Photograph
              </label>
              <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-black/50 px-3 py-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-gold)] cursor-pointer min-h-[44px]">
                <ImagePlus className="w-4 h-4 text-[var(--accent-gold)]" />
                <span>{uploading ? 'Compressing...' : photoPreview ? 'Replace Photo' : 'Upload Product Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e.target.files?.[0], 'photo')}
                />
              </label>
              {photoPreview && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={photoPreview}
                    alt="Product preview"
                    className="w-16 h-16 rounded-lg object-cover border border-[var(--border-subtle)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoKey(undefined);
                      setPhotoPreview(null);
                    }}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Receipt Photograph
              </label>
              <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-black/50 px-3 py-3 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-gold)] cursor-pointer min-h-[44px]">
                <Receipt className="w-4 h-4 text-[var(--accent-gold)]" />
                <span>{uploading ? 'Compressing...' : receiptPreview ? 'Replace Receipt' : 'Upload Receipt Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e.target.files?.[0], 'receipt')}
                />
              </label>
              {receiptPreview && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="w-16 h-16 rounded-lg object-cover border border-[var(--border-subtle)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setReceiptKey(undefined);
                      setReceiptPreview(null);
                    }}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="sm:col-span-2 pt-1">
              <label className="inline-flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDreamItem}
                  onChange={(e) => setIsDreamItem(e.target.checked)}
                  className="w-4 h-4 accent-[#D4AF37]"
                />
                Mark as Signature Dream Item
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[42px]"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold tracking-wide hover:brightness-110 min-h-[42px]"
            >
              {editingItem ? 'SAVE' : 'ADD ITEM'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
