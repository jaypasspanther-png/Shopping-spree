import React, { useState } from 'react';
import { Check, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { VisionDream } from '../types/empire';
import { formatReadableDate, uid } from '../utils/formatters';
import { compressImageFile, saveMediaDataUrl } from '../utils/storage';
import { MediaThumbnail } from './BullEmblem';

interface VisionBoardSectionProps {
  dreams: VisionDream[];
  categories: string[];
  mediaVersion: number;
  onAddDream: (dream: VisionDream) => void;
  onToggleAchieved: (id: string) => void;
  onDeleteDream: (id: string) => void;
  onAddCategory: (cat: string) => void;
  onMediaUpdated: () => void;
}

export const VisionBoardSection: React.FC<VisionBoardSectionProps> = ({
  dreams,
  categories,
  mediaVersion,
  onAddDream,
  onToggleAchieved,
  onDeleteDream,
  onAddCategory,
  onMediaUpdated,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0] ?? 'Real Estate');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [photoKey, setPhotoKey] = useState<string | undefined>(undefined);
  const [newCat, setNewCat] = useState('');
  const [filterCat, setFilterCat] = useState('all');

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const compressed = await compressImageFile(file, 1080, 0.82);
    const key = uid('vision_photo');
    await saveMediaDataUrl(key, compressed);
    setPhotoKey(key);
    onMediaUpdated();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddDream({
      id: uid('dream'),
      title: title.trim(),
      category,
      description: description.trim(),
      targetDate,
      achieved: false,
      photoKey,
    });
    setTitle('');
    setDescription('');
    setTargetDate('');
    setPhotoKey(undefined);
  };

  const visibleDreams =
    filterCat === 'all' ? dreams : dreams.filter((d) => d.category === filterCat);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
          MY VISION BOARD
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Curate your golden-framed lifestyle goals, target dates, and realized milestones.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="luxury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
          Add Dream to Vision Board
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Dream Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sovereign Mansion & Nyati Showroom"
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Dream Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe how this milestone shapes your empire..."
              className="w-full rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Dream Photograph</label>
            <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-black/50 py-2 text-xs text-[var(--text-secondary)] cursor-pointer hover:border-[var(--accent-gold)] min-h-[38px]">
              <ImagePlus className="w-4 h-4 text-[var(--accent-gold)]" />
              <span>{photoKey ? 'Photo Ready' : 'Upload Dream Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="Add dream category..."
              className="rounded-lg bg-black/70 border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (newCat.trim()) {
                  onAddCategory(newCat.trim());
                  setCategory(newCat.trim());
                  setNewCat('');
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--accent-gold)]"
            >
              Add Category
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-black text-xs font-bold min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Pin to Vision Board
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCat('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
            filterCat === 'all'
              ? 'bg-[var(--accent-gold)] text-black border-[var(--accent-gold)]'
              : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          All Dreams ({dreams.length})
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              filterCat === c
                ? 'bg-[var(--accent-gold)] text-black border-[var(--accent-gold)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {visibleDreams.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          No vision dreams pinned in this category yet. Upload an inspiring photo above to visualize your next milestone.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleDreams.map((dream) => (
            <div
              key={dream.id}
              className={`luxury-card rounded-2xl overflow-hidden flex flex-col justify-between border-2 ${
                dream.achieved ? 'border-[#D4AF37]' : 'border-[var(--border-subtle)]'
              }`}
            >
              <div className="relative h-52 w-full bg-black">
                <MediaThumbnail
                  photoKey={dream.photoKey}
                  alt={dream.title}
                  iconName="Sparkles"
                  className="w-full h-full rounded-none border-0"
                  mediaVersion={mediaVersion}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                {dream.achieved && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#1B5E20] text-[#FFD700] text-[10px] font-bold border border-[#D4AF37]">
                    ACHIEVED
                  </span>
                )}
              </div>
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="text-[11px] text-[var(--accent-gold)]">
                    {dream.category}
                    {dream.targetDate ? ` · Target ${formatReadableDate(dream.targetDate)}` : ''}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {dream.title}
                  </h3>
                  {dream.description && (
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {dream.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => onToggleAchieved(dream.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border min-h-[40px] ${
                      dream.achieved
                        ? 'bg-[#1B5E20] border-[#D4AF37] text-[#FFD700]'
                        : 'bg-black/60 border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {dream.achieved ? 'Achieved' : 'Mark Achieved'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDream(dream.id)}
                    className="p-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-red-400"
                    aria-label={`Delete ${dream.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
