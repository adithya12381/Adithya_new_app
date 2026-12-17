import React, { useMemo, useState } from 'react';
import { CalendarHeart, Check, Image, Music, Search } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CustomDayCategory,
  CustomDayEntry,
  formatHumanDate,
  MONTHS,
} from '../data/calendar2027';

interface MemoriesTimelineProps {
  customDays: Record<string, CustomDayEntry>;
  photoMonths: number[];
  songMonths: number[];
  photoLocks: Record<number, boolean>;
  onJumpToMonth: (monthIndex: number) => void;
  onEditDate: (dateKey: string) => void;
}

export const MemoriesTimeline: React.FC<MemoriesTimelineProps> = ({
  customDays,
  photoMonths,
  songMonths,
  photoLocks,
  onJumpToMonth,
  onEditDate,
}) => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | CustomDayCategory>('all');

  const sortedMemories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.entries(customDays)
      .filter(([, entry]) => {
        if (filterCategory !== 'all' && entry.category !== filterCategory) {
          return false;
        }
        if (!q) return true;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.note.toLowerCase().includes(q)
        );
      })
      .sort(([a], [b]) => a.localeCompare(b));
  }, [customDays, search, filterCategory]);

  return (
    <div className="space-y-6">
      {/* 12-Month Keepsake Readiness */}
      <section className="rounded-2xl border border-white/10 bg-[#1c121e] p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#faf4f0] sm:text-3xl">
              12-Month Keepsake Vault
            </h2>
            <p className="mt-1 text-sm text-[#b9a5ba]">
              Tap any month to prepare its offline photo and song for 2027.
            </p>
          </div>
          <p className="font-mono-tabular text-xs text-[#e8b878]">
            {photoMonths.length}/12 photos · {songMonths.length}/12 songs saved
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {MONTHS.map((name, idx) => {
            const hasPhoto = photoMonths.includes(idx);
            const hasSong = songMonths.includes(idx);
            const isLocked = !!photoLocks[idx];
            return (
              <button
                key={name}
                type="button"
                onClick={() => onJumpToMonth(idx)}
                className="flex flex-col items-start justify-between rounded-xl border border-white/10 bg-[#241827] p-3 text-left transition-colors hover:border-[#e8b878]/50 hover:bg-[#2a1c2d] cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-sm font-semibold text-[#faf4f0]">{name}</span>
                  {isLocked && (
                    <span className="text-[11px] text-[#e8b878]">Locked</span>
                  )}
                </div>
                <div className="mt-2.5 flex items-center gap-3 text-xs text-[#b9a5ba]">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      hasPhoto ? 'text-[#95d5b2]' : 'text-[#7c687e]'
                    }`}
                  >
                    {hasPhoto ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Image className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Photo
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      hasSong ? 'text-[#ffb8c9]' : 'text-[#7c687e]'
                    }`}
                  >
                    {hasSong ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Song
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Special Days List */}
      <section className="rounded-2xl border border-white/10 bg-[#1c121e] p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#faf4f0] sm:text-3xl">
              Marked Special Days
            </h2>
            <p className="mt-0.5 text-sm text-[#b9a5ba]">
              {Object.keys(customDays).length} personal dates saved on this device
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9f89a1]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories..."
              className="w-full rounded-xl border border-white/12 bg-[#130b15] py-2 pl-9 pr-3 text-sm text-[#faf4f0] placeholder:text-[#7c687e] focus:border-[#e8b878] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-4 flex flex-wrap gap-1.5 rounded-xl bg-[#130b15] p-1">
          {(['all', 'anniversary', 'date', 'milestone', 'note'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filterCategory === cat
                  ? 'bg-[#e8b878] text-[#1a0d1e]'
                  : 'text-[#b9a5ba] hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {sortedMemories.length === 0 ? (
          <div className="rounded-xl border border-white/8 bg-[#160e18] px-4 py-10 text-center">
            <CalendarHeart className="mx-auto mb-3 h-7 w-7 text-[#e8b878]/70" aria-hidden="true" />
            <p className="text-sm font-medium text-[#faf4f0]">No special dates recorded yet</p>
            <p className="mt-1 text-xs text-[#b9a5ba]">
              Tap any date on the 2027 calendar to save an anniversary, date night, or love note.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/8">
            {sortedMemories.map(([dateKey, entry]) => (
              <button
                key={dateKey}
                type="button"
                onClick={() => onEditDate(dateKey)}
                className="flex w-full items-start justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/[0.03] px-2 rounded-lg cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#b9a5ba]">
                    <span className="font-mono-tabular text-[#e8b878]">{dateKey}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[entry.category || 'note']}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatHumanDate(dateKey)}</span>
                  </div>
                  <p className="text-base font-semibold text-[#faf4f0]">{entry.title}</p>
                  {entry.note && (
                    <p className="line-clamp-2 text-sm text-[#c8b6c9]">{entry.note}</p>
                  )}
                </div>
                <span className="shrink-0 text-xs font-medium text-[#e8b878]">Edit</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
