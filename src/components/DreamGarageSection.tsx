import React, { useState } from 'react';
import { Check, Edit2, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { DreamVehicle } from '../types/empire';
import { formatUGX, uid } from '../utils/formatters';
import { compressImageFile, saveMediaDataUrl } from '../utils/storage';
import { MediaThumbnail } from './BullEmblem';

interface DreamGarageSectionProps {
  vehicles: DreamVehicle[];
  mediaVersion: number;
  onSaveVehicle: (vehicle: DreamVehicle, isNew: boolean) => void;
  onDeleteVehicle: (id: string) => void;
  onMediaUpdated: () => void;
}

export const DreamGarageSection: React.FC<DreamGarageSectionProps> = ({
  vehicles,
  mediaVersion,
  onSaveVehicle,
  onDeleteVehicle,
  onMediaUpdated,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DreamVehicle | null>(null);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [amountSaved, setAmountSaved] = useState('0');
  const [purchased, setPurchased] = useState(false);
  const [notes, setNotes] = useState('');
  const [photoKey, setPhotoKey] = useState<string | undefined>(undefined);

  const openModal = (v: DreamVehicle | null) => {
    setEditing(v);
    if (v) {
      setName(v.name);
      setBrand(v.brand);
      setModel(v.model);
      setTargetPrice(v.targetPrice === null ? '' : String(v.targetPrice));
      setAmountSaved(String(v.amountSaved ?? 0));
      setPurchased(v.purchased);
      setNotes(v.notes);
      setPhotoKey(v.photoKey);
    } else {
      setName('');
      setBrand('');
      setModel('');
      setTargetPrice('');
      setAmountSaved('0');
      setPurchased(false);
      setNotes('');
      setPhotoKey(undefined);
    }
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const compressed = await compressImageFile(file, 1080, 0.8);
    const key = uid('veh_photo');
    await saveMediaDataUrl(key, compressed);
    setPhotoKey(key);
    onMediaUpdated();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedTarget = targetPrice.trim() === '' ? null : Math.max(0, Number(targetPrice) || 0);
    const parsedSaved = Math.max(0, Number(amountSaved) || 0);

    const payload: DreamVehicle = {
      id: editing?.id ?? uid('veh'),
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      targetPrice: parsedTarget,
      amountSaved: parsedSaved,
      purchased,
      notes: notes.trim(),
      photoKey,
      staticImage: editing?.staticImage,
    };
    onSaveVehicle(payload, !editing);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY DREAM GARAGE
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            NYATI MOTORS Fleet · Set your own target valuations and track vehicle savings progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold hover:brightness-110 min-h-[42px] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Dream Vehicle
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((v) => {
          const pct =
            v.purchased
              ? 100
              : v.targetPrice && v.targetPrice > 0
              ? Math.min(100, Math.round((v.amountSaved / v.targetPrice) * 100))
              : 0;
          const icon = v.name.toLowerCase().includes('jet')
            ? 'Plane'
            : v.name.toLowerCase().includes('motor')
            ? 'Bike'
            : 'Car';

          return (
            <div
              key={v.id}
              className={`luxury-card rounded-2xl overflow-hidden flex flex-col justify-between ${
                v.purchased ? 'border-[#D4AF37]' : ''
              }`}
            >
              <div className="relative h-48 w-full bg-black">
                <MediaThumbnail
                  photoKey={v.photoKey}
                  staticImage={v.staticImage}
                  alt={v.name}
                  iconName={icon}
                  className="w-full h-full rounded-none border-0"
                  mediaVersion={mediaVersion}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
                      {v.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {[v.brand, v.model].filter(Boolean).join(' · ') || 'Custom Specification'}
                    </p>
                  </div>
                  {v.purchased && (
                    <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-[#1B5E20] text-[#FFD700] border border-[#D4AF37]">
                      ACQUIRED
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Target Price</span>
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                      {v.targetPrice === null ? 'Not Set' : formatUGX(v.targetPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">Amount Saved</span>
                    <span className="font-mono-num font-semibold text-[var(--accent-gold)]">
                      {formatUGX(v.amountSaved)}
                    </span>
                  </div>
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Savings Progress</span>
                      <span className="font-mono-num font-semibold text-[var(--accent-bright)]">
                        {v.targetPrice ? `${pct}%` : v.purchased ? '100%' : 'Set target'}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-black/70 border border-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1B5E20] via-[#D4AF37] to-[#FFD700]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  {v.notes && (
                    <p className="text-xs text-[var(--text-secondary)] pt-1 line-clamp-2">
                      {v.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() =>
                      onSaveVehicle({ ...v, purchased: !v.purchased }, false)
                    }
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border min-h-[40px] ${
                      v.purchased
                        ? 'bg-[#1B5E20] border-[#D4AF37] text-[#FFD700]'
                        : 'bg-black/60 border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {v.purchased ? 'Purchased' : 'Mark Purchased'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal(v)}
                    className="p-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-bright)] min-h-[40px] min-w-[40px] flex items-center justify-center"
                    aria-label={`Edit ${v.name}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVehicle(v.id)}
                    className="p-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-400 min-h-[40px] min-w-[40px] flex items-center justify-center"
                    aria-label={`Delete ${v.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vehicle Edit / Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="luxury-card w-full max-w-lg rounded-2xl p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h3 className="font-display text-lg font-bold text-[var(--accent-bright)]">
                {editing ? `Edit ${editing.name}` : 'Add Dream Vehicle'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 text-[var(--text-muted)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Vehicle Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Model</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Target Price (UGX)</label>
                  <input
                    type="number"
                    min={0}
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Amount Saved (UGX)</label>
                  <input
                    type="number"
                    min={0}
                    value={amountSaved}
                    onChange={(e) => setAmountSaved(e.target.value)}
                    className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Vehicle Photograph</label>
                <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-black/50 py-2.5 text-xs text-[var(--text-secondary)] cursor-pointer hover:border-[var(--accent-gold)]">
                  <ImagePlus className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>{photoKey ? 'Change Uploaded Photo' : 'Upload Vehicle Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Personal Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={purchased}
                  onChange={(e) => setPurchased(e.target.checked)}
                  className="w-4 h-4 accent-[#D4AF37]"
                />
                Vehicle Acquired / Purchased
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-bold"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
