import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Gift, Sparkles } from 'lucide-react';
import {
  CustomDayEntry,
  FIXED_EVENTS_2027,
  formatDateKey,
  MONTHS,
} from '../data/calendar2027';

interface CalendarGridProps {
  currentMonth: number;
  photoUrl: string | null;
  customDays: Record<string, CustomDayEntry>;
  recipientName: string;
  onSelectMonth: (monthIndex: number) => void;
  onOpenDate: (dateKey: string) => void;
  onOpenBirthdayGift: () => void;
}

type BackdropMode = 'glass' | 'vivid' | 'off';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BG_MODE_STORAGE_KEY = 'cal2027_grid_bg_mode_v1';

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  currentMonth,
  photoUrl,
  customDays,
  recipientName,
  onSelectMonth,
  onOpenDate,
  onOpenBirthdayGift,
}) => {
  const [bgMode, setBgMode] = useState<BackdropMode>(() => {
    const saved = localStorage.getItem(BG_MODE_STORAGE_KEY);
    if (saved === 'glass' || saved === 'vivid' || saved === 'off') return saved;
    return 'glass';
  });

  const year = 2027;
  const firstDayOfMonth = new Date(year, currentMonth, 1).getDay();
  const daysInMonth = new Date(year, currentMonth + 1, 0).getDate();
  const isJuly = currentMonth === 6;

  const activeBgPhoto =
    photoUrl ||
    (isJuly ? '/src/assets/images/birthday_keepsake_cover_1797497178639.jpg' : null);
  const showBackdrop = Boolean(activeBgPhoto && bgMode !== 'off');

  const cycleBgMode = () => {
    const next: BackdropMode =
      bgMode === 'glass' ? 'vivid' : bgMode === 'vivid' ? 'off' : 'glass';
    setBgMode(next);
    localStorage.setItem(BG_MODE_STORAGE_KEY, next);
  };

  const emptySlots = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-[#1c121e] p-4 sm:p-6">
      {/* July Birthday Spotlight Banner */}
      {isJuly && (
        <div className="mb-5 flex flex-col justify-between gap-4 rounded-xl border border-[#f06a8a]/35 bg-gradient-to-r from-[#2c1527] to-[#231424] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#e8b878]">
              July 6, 2027 · Birthday Spotlight
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#faf4f0] text-balance">
              Happy Birthday, {recipientName}
            </h3>
            <p className="text-sm text-[#d6c2d7]">
              Your birthday letter and surprise keepsake are ready whenever you want to open them.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBirthdayGift}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f06a8a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#ff7d9b] whitespace-nowrap cursor-pointer"
          >
            <Gift className="h-4 w-4" aria-hidden="true" />
            <span>Open Gift</span>
          </button>
        </div>
      )}

      {/* Month Strip Quick Selector */}
      <div className="mb-5 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {MONTHS.map((name, idx) => {
          const active = idx === currentMonth;
          const hasBirthday = idx === 6;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelectMonth(idx)}
              className={`relative flex min-h-[40px] items-center justify-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#e8b878] text-[#1a0d1e] font-semibold'
                  : 'bg-white/5 text-[#c8b6c9] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{name.slice(0, 3)}</span>
              {hasBirthday && !active && (
                <span
                  aria-hidden="true"
                  className="ml-1 text-[10px] text-[#f06a8a]"
                >
                  ♥
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Calendar Title & Arrows */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#faf4f0] sm:text-4xl">
            {MONTHS[currentMonth]} <span className="font-mono-tabular text-[#e8b878]">2027</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#b9a5ba]">
            Tap any date to view details or save a personal memory
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeBgPhoto && (
            <button
              type="button"
              onClick={cycleBgMode}
              title="Adjust calendar photo background visibility"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-[#e6d8e7] hover:bg-white/10 whitespace-nowrap cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#e8b878]" aria-hidden="true" />
              <span>
                {bgMode === 'glass'
                  ? 'Photo: Soft'
                  : bgMode === 'vivid'
                    ? 'Photo: Clear'
                    : 'Photo: Off'}
              </span>
            </button>
          )}
          {!isJuly && (
            <button
              type="button"
              onClick={() => onSelectMonth(6)}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f06a8a]/30 bg-[#f06a8a]/10 px-3 py-2 text-xs font-medium text-[#ffb8c9] hover:bg-[#f06a8a]/20 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>July 6</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectMonth((currentMonth + 11) % 12)}
            aria-label="Previous month"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#faf4f0] transition-colors hover:bg-white/10 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSelectMonth((currentMonth + 1) % 12)}
            aria-label="Next month"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#faf4f0] transition-colors hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Calendar Grid Container with Optional Month Photo Backdrop */}
      <div
        className={`relative overflow-hidden rounded-2xl ${
          showBackdrop ? 'border border-white/15 p-2 sm:p-3' : ''
        }`}
      >
        {showBackdrop && activeBgPhoto && (
          <>
            <img
              src={activeBgPhoto}
              alt={`${MONTHS[currentMonth]} 2027 calendar backdrop`}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${
                bgMode === 'vivid'
                  ? 'bg-gradient-to-b from-[#120a14]/50 via-[#120a14]/35 to-[#120a14]/55'
                  : 'bg-gradient-to-b from-[#120a14]/70 via-[#120a14]/55 to-[#120a14]/70'
              }`}
            />
          </>
        )}

        <div className="relative z-10">
          {/* Weekday Header */}
          <div className="mb-1.5 grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className={`py-1.5 text-center text-xs font-semibold ${
                  showBackdrop
                    ? 'text-[#f7e7d4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]'
                    : 'text-[#9f89a1]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {emptySlots.map((slot) => (
              <div key={`empty-${slot}`} className="min-h-[68px] sm:min-h-[82px]" />
            ))}

            {days.map((day) => {
              const dateKey = formatDateKey(year, currentMonth, day);
              const fixed = FIXED_EVENTS_2027[dateKey];
              const custom = customDays[dateKey];
              const isBirthday = dateKey === '2027-07-06';

              const cellBgClass = showBackdrop
                ? bgMode === 'vivid'
                  ? isBirthday
                    ? 'border-[#f06a8a]/80 bg-[#311528]/60 backdrop-blur-[2px] hover:border-[#f06a8a]'
                    : custom
                      ? 'border-[#74c69d]/70 bg-[#13221c]/60 backdrop-blur-[2px] hover:border-[#74c69d]'
                      : fixed?.type === 'poya'
                        ? 'border-[#e8b878]/70 bg-[#261a14]/60 backdrop-blur-[2px] hover:border-[#e8b878]'
                        : 'border-white/20 bg-[#120a14]/45 backdrop-blur-[2px] hover:border-[#e8b878]/70 hover:bg-[#120a14]/65'
                  : isBirthday
                    ? 'border-[#f06a8a]/75 bg-[#311528]/75 backdrop-blur-[4px] hover:border-[#f06a8a]'
                    : custom
                      ? 'border-[#74c69d]/60 bg-[#16221e]/75 backdrop-blur-[4px] hover:border-[#74c69d]'
                      : fixed?.type === 'poya'
                        ? 'border-[#e8b878]/60 bg-[#251b18]/75 backdrop-blur-[4px] hover:border-[#e8b878]'
                        : 'border-white/18 bg-[#140b17]/65 backdrop-blur-[4px] hover:border-[#e8b878]/65 hover:bg-[#1a0f1e]/80'
                : isBirthday
                  ? 'border-[#f06a8a]/60 bg-[#311528] hover:border-[#f06a8a]'
                  : custom
                    ? 'border-[#52b788]/45 bg-[#1b2421] hover:border-[#52b788]'
                    : fixed?.type === 'poya'
                      ? 'border-[#e8b878]/35 bg-[#251b1b] hover:border-[#e8b878]'
                      : 'border-white/8 bg-[#241827] hover:border-[#e8b878]/50 hover:bg-[#2a1c2d]';

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => onOpenDate(dateKey)}
                  className={`group flex min-h-[68px] sm:min-h-[82px] flex-col justify-between rounded-xl border p-1.5 sm:p-2 text-left transition-colors cursor-pointer ${cellBgClass}`}
                >
                  <div className="flex w-full items-start justify-between gap-1">
                    <span
                      className={`font-mono-tabular text-xs sm:text-sm font-bold ${
                        showBackdrop ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]' : ''
                      } ${
                        isBirthday
                          ? 'text-[#ffb8c9]'
                          : fixed?.type === 'poya'
                            ? 'text-[#f6cb8d]'
                            : 'text-white'
                      }`}
                    >
                      {day}
                    </span>
                    {isBirthday && (
                      <span className="text-[11px] leading-none text-[#ff85a3]" aria-label="Birthday">
                        ♥
                      </span>
                    )}
                  </div>

                  <div className="mt-1 space-y-0.5 overflow-hidden">
                    {fixed && (
                      <p
                        className={`truncate text-[9.5px] sm:text-[10px] leading-tight font-semibold ${
                          showBackdrop ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]' : ''
                        } ${
                          fixed.type === 'birthday'
                            ? 'text-[#ffd0dc]'
                            : fixed.type === 'poya'
                              ? 'text-[#fae0b4]'
                              : 'text-[#dfd0ff]'
                        }`}
                      >
                        {fixed.label}
                      </p>
                    )}
                    {custom && (
                      <p
                        className={`truncate text-[9.5px] sm:text-[10px] leading-tight font-semibold text-[#b7eccb] ${
                          showBackdrop ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]' : ''
                        }`}
                      >
                        ★ {custom.title}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Unboxed Clean Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-xs text-[#b9a5ba]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#e8b878]" aria-hidden="true" />
          Poya Day
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#b991f5]" aria-hidden="true" />
          Sri Lanka Holiday
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#f06a8a]" aria-hidden="true" />
          July 6 Birthday
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-[#74c69d]" aria-hidden="true" />
          Your Special Day
        </span>
      </div>
    </section>
  );
};
