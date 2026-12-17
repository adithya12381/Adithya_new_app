import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Gift,
  HeartHandshake,
  Image as ImageIcon,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react';
import { CalendarGrid } from './components/CalendarGrid';
import { MonthlyMediaPanel } from './components/MonthlyMediaPanel';
import { DayDetailModal } from './components/DayDetailModal';
import { MemoriesTimeline } from './components/MemoriesTimeline';
import { BirthdayModal } from './components/BirthdayModal';
import { SettingsBackupModal } from './components/SettingsBackupModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  CoupleProfile,
  CustomDayEntry,
  DEFAULT_COUPLE_PROFILE,
  MONTHS,
} from './data/calendar2027';
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  deleteBinaryMedia,
  getAllMediaRecords,
  getBinaryMedia,
  getMediaInventory,
  putRawMediaRecord,
  saveBinaryMedia,
  SerializedMediaRecord,
} from './lib/mediaDb';

const STORAGE_KEYS = {
  locks: 'cal2027_photo_locks_v1',
  customDays: 'cal2027_custom_days_v1',
  muted: 'cal2027_song_muted_v1',
  profile: 'cal2027_couple_profile_v1',
};

const ICON_KEY = 'app_icon_2027';

type ActiveTab = 'calendar' | 'media' | 'memories';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [currentMonth, setCurrentMonth] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');

  const [photoLocks, setPhotoLocks] = useState<Record<number, boolean>>(() =>
    loadJson<Record<number, boolean>>(STORAGE_KEYS.locks, {})
  );
  const [customDays, setCustomDays] = useState<Record<string, CustomDayEntry>>(() =>
    loadJson<Record<string, CustomDayEntry>>(STORAGE_KEYS.customDays, {})
  );
  const [songMuted, setSongMuted] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.muted) === 'true'
  );
  const [profile, setProfile] = useState<CoupleProfile>(() => ({
    ...DEFAULT_COUPLE_PROFILE,
    ...loadJson<Partial<CoupleProfile>>(STORAGE_KEYS.profile, {}),
  }));

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [songUrl, setSongUrl] = useState<string | null>(null);
  const [songName, setSongName] = useState<string | null>(null);
  const [emblemUrl, setEmblemUrl] = useState<string | null>(null);

  const [inventory, setInventory] = useState<{
    photoMonths: number[];
    songMonths: number[];
  }>({ photoMonths: [], songMonths: [] });

  const [editingDateKey, setEditingDateKey] = useState<string | null>(null);
  const [birthdayModalOpen, setBirthdayModalOpen] = useState<boolean>(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshInventory = useCallback(async () => {
    const inv = await getMediaInventory();
    setInventory({ photoMonths: inv.photoMonths, songMonths: inv.songMonths });
  }, []);

  const loadEmblem = useCallback(async () => {
    const record = await getBinaryMedia(ICON_KEY);
    setEmblemUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      if (record?.buffer) {
        const blob = new Blob([record.buffer], {
          type: record.mimeType || 'image/png',
        });
        return URL.createObjectURL(blob);
      }
      return null;
    });
  }, []);

  const loadMonthMedia = useCallback(async (monthIndex: number) => {
    const [photoRec, songRec] = await Promise.all([
      getBinaryMedia(`photo_2027_${monthIndex}`),
      getBinaryMedia(`song_2027_${monthIndex}`),
    ]);

    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      if (photoRec?.buffer) {
        return URL.createObjectURL(
          new Blob([photoRec.buffer], { type: photoRec.mimeType || 'image/jpeg' })
        );
      }
      return null;
    });
    setPhotoName(photoRec?.name || null);

    setSongUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      if (songRec?.buffer) {
        return URL.createObjectURL(
          new Blob([songRec.buffer], { type: songRec.mimeType || 'audio/mpeg' })
        );
      }
      return null;
    });
    setSongName(songRec?.name || null);
  }, []);

  useEffect(() => {
    loadEmblem();
    refreshInventory();
  }, [loadEmblem, refreshInventory]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) {
        await loadMonthMedia(currentMonth);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentMonth, loadMonthMedia]);

  // Persist local states cleanly
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.locks, JSON.stringify(photoLocks));
  }, [photoLocks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customDays, JSON.stringify(customDays));
  }, [customDays]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.muted, String(songMuted));
  }, [songMuted]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  const counters = useMemo(() => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const startParts = profile.relationshipStartDate.split('-').map(Number);
    let daysTogether = 0;
    if (startParts.length === 3 && !startParts.some(Number.isNaN)) {
      const start = new Date(startParts[0], startParts[1] - 1, startParts[2]);
      daysTogether = Math.max(
        0,
        Math.floor((todayMidnight.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      );
    }

    const birthday2027 = new Date(2027, 6, 6);
    const daysUntilBirthday = Math.ceil(
      (birthday2027.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
    );

    return { daysTogether, daysUntilBirthday };
  }, [profile.relationshipStartDate]);

  const handleSelectPhoto = async (file: File) => {
    await saveBinaryMedia(`photo_2027_${currentMonth}`, file);
    await loadMonthMedia(currentMonth);
    await refreshInventory();
    showToast(`${MONTHS[currentMonth]} photo saved offline.`);
  };

  const handleRemovePhoto = async () => {
    await deleteBinaryMedia(`photo_2027_${currentMonth}`);
    await loadMonthMedia(currentMonth);
    await refreshInventory();
    showToast(`${MONTHS[currentMonth]} photo removed.`);
  };

  const handleToggleLock = () => {
    const next = !photoLocks[currentMonth];
    setPhotoLocks((prev) => ({ ...prev, [currentMonth]: next }));
    showToast(
      next
        ? `${MONTHS[currentMonth]} photo locked.`
        : `${MONTHS[currentMonth]} photo unlocked.`
    );
  };

  const handleSelectSong = async (file: File) => {
    await saveBinaryMedia(`song_2027_${currentMonth}`, file);
    setSongMuted(false);
    await loadMonthMedia(currentMonth);
    await refreshInventory();
    showToast(`${MONTHS[currentMonth]} song saved offline.`);
  };

  const handleRemoveSong = async () => {
    await deleteBinaryMedia(`song_2027_${currentMonth}`);
    await loadMonthMedia(currentMonth);
    await refreshInventory();
    showToast(`${MONTHS[currentMonth]} song removed.`);
  };

  const handleSaveSpecialDay = (dateKey: string, entry: CustomDayEntry) => {
    setCustomDays((prev) => ({ ...prev, [dateKey]: entry }));
    showToast(`Saved memory for ${dateKey}.`);
  };

  const handleDeleteSpecialDay = (dateKey: string) => {
    setCustomDays((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      return next;
    });
    showToast(`Removed memory for ${dateKey}.`);
  };

  const handleUploadEmblem = async (file: File) => {
    await saveBinaryMedia(ICON_KEY, file);
    await loadEmblem();
    showToast('App header emblem updated.');
  };

  const handleResetEmblem = async () => {
    await deleteBinaryMedia(ICON_KEY);
    await loadEmblem();
    showToast('Restored default romantic calendar icon.');
  };

  const handleExportBackup = async (includeMedia: boolean) => {
    let mediaItems: SerializedMediaRecord[] = [];
    if (includeMedia) {
      const allRecords = await getAllMediaRecords();
      mediaItems = allRecords.map((rec) => ({
        key: rec.key,
        base64: arrayBufferToBase64(rec.buffer),
        mimeType: rec.mimeType,
        name: rec.name,
        updatedAt: rec.updatedAt,
      }));
    }

    const payload = {
      version: 2,
      year: 2027,
      exportedAt: new Date().toISOString(),
      photoLocks,
      customDays,
      songMuted,
      profile,
      mediaItems,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = includeMedia
      ? 'romantic-calendar-2027-full-backup.json'
      : 'romantic-calendar-2027-notes.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      includeMedia
        ? 'Full offline backup (with photos & songs) downloaded.'
        : 'Notes & settings backup downloaded.'
    );
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || typeof data !== 'object') {
        showToast('Invalid backup file format.');
        return;
      }

      if (data.photoLocks && typeof data.photoLocks === 'object') {
        setPhotoLocks(data.photoLocks);
      }

      if (data.customDays && typeof data.customDays === 'object') {
        const normalized: Record<string, CustomDayEntry> = {};
        for (const [k, val] of Object.entries(data.customDays)) {
          if (val && typeof val === 'object') {
            const v = val as Partial<CustomDayEntry>;
            normalized[k] = {
              title: v.title || 'Special Day',
              note: v.note || '',
              category: v.category || 'note',
              updatedAt: v.updatedAt || Date.now(),
            };
          }
        }
        setCustomDays(normalized);
      }

      if (typeof data.songMuted === 'boolean') {
        setSongMuted(data.songMuted);
      }

      if (data.profile && typeof data.profile === 'object') {
        setProfile((prev) => ({ ...prev, ...data.profile }));
      }

      if (Array.isArray(data.mediaItems)) {
        for (const item of data.mediaItems as SerializedMediaRecord[]) {
          if (item?.key && item?.base64) {
            await putRawMediaRecord({
              key: item.key,
              buffer: base64ToArrayBuffer(item.base64),
              mimeType: item.mimeType || 'application/octet-stream',
              name: item.name || item.key,
              updatedAt: item.updatedAt || Date.now(),
            });
          }
        }
      }

      await loadEmblem();
      await loadMonthMedia(currentMonth);
      await refreshInventory();
      showToast('Backup restored successfully.');
    } catch {
      showToast('Could not restore backup. Please check the JSON file.');
    }
  };

  return (
    <div className="min-h-screen bg-[#120a14] pb-20 text-[#faf4f0] md:pb-10">
      {/* Sticky Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#120a14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand Wordmark + Icon */}
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={emblemUrl || '/src/assets/images/romantic_calendar_icon_1797497176677.jpg'}
              alt="2027 Romantic Calendar Icon"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-xl border border-[#e8b878]/40 object-cover"
            />
            <span className="font-display text-xl font-semibold tracking-tight text-[#faf4f0]">
              2027 Romantic Calendar
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#b9a5ba]">
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeTab === 'calendar'
                  ? 'border-b-2 border-[#e8b878] text-[#faf4f0]'
                  : 'hover:text-white'
              }`}
            >
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('memories')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeTab === 'memories'
                  ? 'border-b-2 border-[#e8b878] text-[#faf4f0]'
                  : 'hover:text-white'
              }`}
            >
              Memories
            </button>
            <button
              type="button"
              onClick={() => setBirthdayModalOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 text-[#ffb8c9] transition-colors hover:text-white cursor-pointer"
            >
              July 6 Gift
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white cursor-pointer"
            >
              Personalize
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setBirthdayModalOpen(true)}
              className="hidden sm:inline-flex md:hidden min-h-[40px] items-center gap-1.5 rounded-xl bg-[#f06a8a]/20 px-3 py-2 text-xs font-semibold text-[#ffb8c9] cursor-pointer"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>July 6</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {/* Clean Unboxed Hero Summary Strip */}
        <div className="mb-5 flex flex-col justify-between gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-[#e8b878]">
              Made for {profile.recipientName}
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#faf4f0] sm:text-3xl text-balance">
              Our 2027 Keepsake Calendar
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#b9a5ba]">
            <span className="font-mono-tabular text-[#faf4f0]">
              {counters.daysTogether.toLocaleString()} days together
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#ffb8c9]">
              {counters.daysUntilBirthday > 0
                ? `${counters.daysUntilBirthday} days to July 6`
                : counters.daysUntilBirthday === 0
                  ? 'Happy Birthday Today'
                  : 'July 6 celebrated'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {Object.keys(customDays).length} special days
            </span>
          </div>
        </div>

        {/* Workspace Content */}
        {activeTab === 'memories' ? (
          <MemoriesTimeline
            customDays={customDays}
            photoMonths={inventory.photoMonths}
            songMonths={inventory.songMonths}
            photoLocks={photoLocks}
            onJumpToMonth={(m) => {
              setCurrentMonth(m);
              setActiveTab('calendar');
            }}
            onEditDate={(dateKey) => setEditingDateKey(dateKey)}
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[400px_1fr]">
            {/* Left Studio: Monthly Photo & Song (Hidden on mobile when Calendar tab active, visible when Media tab active, always visible on lg+) */}
            <div className={activeTab === 'media' ? 'block' : 'hidden lg:block'}>
              <MonthlyMediaPanel
                currentMonth={currentMonth}
                photoUrl={photoUrl}
                photoName={photoName}
                isLocked={!!photoLocks[currentMonth]}
                songUrl={songUrl}
                songName={songName}
                songMuted={songMuted}
                onSelectPhoto={handleSelectPhoto}
                onRemovePhoto={handleRemovePhoto}
                onToggleLock={handleToggleLock}
                onSelectSong={handleSelectSong}
                onRemoveSong={handleRemoveSong}
                onToggleMute={() => setSongMuted((m) => !m)}
                onNotify={showToast}
              />
            </div>

            {/* Right Studio: Interactive 2027 Calendar */}
            <div className={activeTab === 'calendar' ? 'block' : 'hidden lg:block'}>
              <CalendarGrid
                currentMonth={currentMonth}
                photoUrl={photoUrl}
                customDays={customDays}
                recipientName={profile.recipientName}
                onSelectMonth={(m) => setCurrentMonth(m)}
                onOpenDate={(dateKey) => setEditingDateKey(dateKey)}
                onOpenBirthdayGift={() => setBirthdayModalOpen(true)}
              />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Thumb-Zone Bottom Navigation Bar (<= 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 border-t border-white/10 bg-[#160d19]/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'calendar' ? 'text-[#e8b878]' : 'text-[#9f89a1]'
          }`}
        >
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
          <span>Calendar</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('media')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'media' ? 'text-[#e8b878]' : 'text-[#9f89a1]'
          }`}
        >
          <ImageIcon className="h-5 w-5" aria-hidden="true" />
          <span>Photo &amp; Song</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('memories')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
            activeTab === 'memories' ? 'text-[#e8b878]' : 'text-[#9f89a1]'
          }`}
        >
          <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          <span>Memories</span>
        </button>

        <button
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#9f89a1] hover:text-white cursor-pointer"
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span>Gift &amp; Vault</span>
        </button>
      </nav>

      {/* Modals */}
      <DayDetailModal
        dateKey={editingDateKey}
        existingEntry={editingDateKey ? customDays[editingDateKey] : undefined}
        onClose={() => setEditingDateKey(null)}
        onSave={handleSaveSpecialDay}
        onDelete={handleDeleteSpecialDay}
        onOpenBirthdayGift={() => setBirthdayModalOpen(true)}
      />

      <BirthdayModal
        open={birthdayModalOpen}
        profile={profile}
        onClose={() => setBirthdayModalOpen(false)}
        onGoToJuly={() => {
          setCurrentMonth(6);
          setActiveTab('calendar');
        }}
      />

      <SettingsBackupModal
        open={settingsModalOpen}
        profile={profile}
        customEmblemUrl={emblemUrl}
        onClose={() => setSettingsModalOpen(false)}
        onSaveProfile={(next) => {
          setProfile(next);
          showToast('Personalization saved.');
        }}
        onUploadEmblem={handleUploadEmblem}
        onResetEmblem={handleResetEmblem}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {/* Offline Status Indicator (only shown when offline) */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#e8b878]/40 bg-[#231426] px-3.5 py-2 text-xs font-medium text-[#e8b878] shadow-lg md:bottom-5">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Offline Mode · Saved locally on device</span>
        </div>
      )}

      {/* Non-blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 right-4 z-50 rounded-xl border border-white/15 bg-[#261829] px-4 py-2.5 text-sm font-medium text-[#faf4f0] shadow-xl md:bottom-5"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
