import React, { useEffect, useState } from 'react';
import { CalendarHeart, Gift, Trash2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CustomDayCategory,
  CustomDayEntry,
  FIXED_EVENTS_2027,
  formatHumanDate,
} from '../data/calendar2027';

interface DayDetailModalProps {
  dateKey: string | null;
  existingEntry: CustomDayEntry | undefined;
  onClose: () => void;
  onSave: (dateKey: string, entry: CustomDayEntry) => void;
  onDelete: (dateKey: string) => void;
  onOpenBirthdayGift: () => void;
}

const CATEGORIES: CustomDayCategory[] = ['anniversary', 'date', 'milestone', 'note'];

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
  dateKey,
  existingEntry,
  onClose,
  onSave,
  onDelete,
  onOpenBirthdayGift,
}) => {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<CustomDayCategory>('note');

  useEffect(() => {
    if (!dateKey) return;
    setTitle(existingEntry?.title || '');
    setNote(existingEntry?.note || '');
    setCategory(existingEntry?.category || 'note');
  }, [dateKey, existingEntry]);

  if (!dateKey) return null;

  const fixedEvent = FIXED_EVENTS_2027[dateKey];
  const isBirthday = dateKey === '2027-07-06';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanNote = note.trim();
    if (!cleanTitle && !cleanNote) {
      onDelete(dateKey);
      onClose();
      return;
    }
    onSave(dateKey, {
      title: cleanTitle || CATEGORY_LABELS[category],
      note: cleanNote,
      category,
      updatedAt: Date.now(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 sm:items-center sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-white/15 bg-[#1c121e] p-5 sm:p-6 text-[#faf4f0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-xs text-[#e8b878]">{dateKey}</p>
            <h3 className="font-display mt-0.5 text-2xl font-semibold text-[#faf4f0]">
              {formatHumanDate(dateKey)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close day details"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#b9a5ba] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {fixedEvent && (
          <div className="mb-4 rounded-xl border border-white/10 bg-[#251828] p-3.5">
            <p className="text-sm font-semibold text-[#e8b878]">{fixedEvent.label}</p>
            <p className="mt-0.5 text-xs text-[#c8b6c9]">{fixedEvent.detail}</p>
            {isBirthday && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBirthdayGift();
                }}
                className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#f06a8a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#ff7d9b] cursor-pointer"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>Open Birthday Surprise</span>
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="mb-2 block text-xs font-medium text-[#b9a5ba]">
              Memory Category
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'border-[#e8b878] bg-[#e8b878]/15 text-[#e8b878]'
                      : 'border-white/10 bg-white/5 text-[#b9a5ba] hover:bg-white/10'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="special-title"
              className="mb-1.5 block text-xs font-medium text-[#b9a5ba]"
            >
              Special Day Title
            </label>
            <input
              id="special-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., First Coffee Date, Anniversary"
              className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3.5 py-2.5 text-sm text-[#faf4f0] placeholder:text-[#7c687e] focus:border-[#e8b878] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="special-note"
              className="mb-1.5 block text-xs font-medium text-[#b9a5ba]"
            >
              Personal Memory or Love Note
            </label>
            <textarea
              id="special-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write something special for this day..."
              className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3.5 py-2.5 text-sm text-[#faf4f0] placeholder:text-[#7c687e] focus:border-[#e8b878] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            {existingEntry ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(dateKey);
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#f06a8a]/30 bg-[#f06a8a]/10 px-3.5 py-2 text-xs font-medium text-[#ffb8c9] hover:bg-[#f06a8a]/20 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-[#d6c2d7] hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#e8b878] px-4 py-2 text-sm font-semibold text-[#1a0d1e] hover:bg-[#f2c88f] cursor-pointer"
              >
                <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                <span>Save Memory</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
