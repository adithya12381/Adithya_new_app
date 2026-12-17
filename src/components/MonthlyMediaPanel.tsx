import React, { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Lock,
  Unlock,
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Trash2,
  Maximize2,
  X,
  Heart,
} from 'lucide-react';
import { MONTH_POEMS, MONTHS } from '../data/calendar2027';

interface MonthlyMediaPanelProps {
  currentMonth: number;
  photoUrl: string | null;
  photoName: string | null;
  isLocked: boolean;
  songUrl: string | null;
  songName: string | null;
  songMuted: boolean;
  onSelectPhoto: (file: File) => void;
  onRemovePhoto: () => void;
  onToggleLock: () => void;
  onSelectSong: (file: File) => void;
  onRemoveSong: () => void;
  onToggleMute: () => void;
  onNotify: (message: string) => void;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MonthlyMediaPanel: React.FC<MonthlyMediaPanelProps> = ({
  currentMonth,
  photoUrl,
  photoName,
  isLocked,
  songUrl,
  songName,
  songMuted,
  onSelectPhoto,
  onRemovePhoto,
  onToggleLock,
  onSelectSong,
  onRemoveSong,
  onToggleMute,
  onNotify,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const songInputRef = useRef<HTMLInputElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const monthName = MONTHS[currentMonth];
  const isJuly = currentMonth === 6;
  const displayFallbackImage = isJuly
    ? '/src/assets/images/birthday_keepsake_cover_1797497178639.jpg'
    : null;
  const activeImageSrc = photoUrl || displayFallbackImage;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(0);
    setDuration(0);
    setNeedsTapToPlay(false);

    if (!songUrl) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      return;
    }

    audio.src = songUrl;
    audio.muted = songMuted;
    audio.load();

    if (!songMuted) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setNeedsTapToPlay(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsTapToPlay(true);
        });
    } else {
      setIsPlaying(false);
    }
  }, [songUrl, currentMonth]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = songMuted;
  }, [songMuted]);

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !songUrl) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (songMuted) {
      onToggleMute();
      audio.muted = false;
    }

    try {
      await audio.play();
      setIsPlaying(true);
      setNeedsTapToPlay(false);
    } catch {
      setIsPlaying(false);
      setNeedsTapToPlay(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const nextTime = Number(e.target.value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handlePhotoPickClick = () => {
    if (isLocked) {
      onNotify(`${monthName} photo is locked. Unlock it first to make changes.`);
      return;
    }
    photoInputRef.current?.click();
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isLocked) {
      onNotify(`${monthName} photo is locked. Unlock it first to replace it.`);
      e.target.value = '';
      return;
    }
    onSelectPhoto(file);
    e.target.value = '';
  };

  const handleSongFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelectSong(file);
    e.target.value = '';
  };

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-[#1c121e] p-4 sm:p-5">
      {/* Header metadata line (no pill sandwich) */}
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#b9a5ba]">
        <div className="flex items-center gap-2 truncate">
          <span className="font-medium text-[#e8b878]">{monthName} 2027</span>
          <span aria-hidden="true">·</span>
          <span>{isLocked ? 'Locked memory' : 'Editable frame'}</span>
        </div>
        {activeImageSrc && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Expand photo"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#b9a5ba] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Photo Frame */}
      <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/10 bg-[#130b15]">
        {activeImageSrc ? (
          <>
            <img
              src={activeImageSrc}
              alt={photoName || `${monthName} 2027 romantic memory`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-12">
              <p className="font-display text-lg leading-snug text-[#faf4f0] italic">
                "{MONTH_POEMS[currentMonth]}"
              </p>
              {!photoUrl && isJuly && (
                <p className="mt-1 text-xs text-[#e8b878]">
                  Birthday keepsake cover · Tap Choose Photo to add your own
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e8b878]/25 bg-[#241628] text-[#e8b878]">
              <Heart className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#faf4f0]">
              {monthName} Frame
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#b9a5ba]">
              {MONTH_POEMS[currentMonth]}
            </p>
            <button
              type="button"
              onClick={handlePhotoPickClick}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-[#e8b878]" aria-hidden="true" />
              <span>Add {monthName} Photo</span>
            </button>
          </div>
        )}
      </div>

      {/* Photo Controls */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoFileChange}
        className="hidden"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePhotoPickClick}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-[#faf4f0] transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
        >
          <ImagePlus className="h-4 w-4 text-[#e8b878]" aria-hidden="true" />
          <span>{photoUrl ? 'Replace Photo' : 'Choose Photo'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLock}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            isLocked
              ? 'border-[#e8b878]/50 bg-[#e8b878]/15 text-[#e8b878]'
              : 'border-white/10 bg-white/5 text-[#b9a5ba] hover:bg-white/10 hover:text-white'
          }`}
        >
          {isLocked ? (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Locked</span>
            </>
          ) : (
            <>
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span>Lock</span>
            </>
          )}
        </button>

        {photoUrl && !isLocked && (
          <button
            type="button"
            onClick={onRemovePhoto}
            aria-label="Remove month photo"
            title="Remove photo"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#b9a5ba] transition-colors hover:border-[#f06a8a]/40 hover:text-[#f06a8a] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="my-4 h-px w-full bg-white/10" />

      {/* Monthly Soundtrack Studio */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Music className="h-4 w-4 shrink-0 text-[#f06a8a]" aria-hidden="true" />
            <span className="truncate text-sm font-medium text-[#faf4f0]">
              {songName ? songName : `${monthName} Soundtrack`}
            </span>
          </div>
          {songUrl && (
            <span className="font-mono-tabular shrink-0 text-xs text-[#b9a5ba]">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>
          )}
        </div>

        {songUrl ? (
          <div className="space-y-3">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.5}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Song progress"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#f06a8a]"
            />

            {needsTapToPlay && !isPlaying && (
              <p className="text-xs text-[#e8b878]">
                Browser paused autoplay — tap Play to listen offline.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlayPause}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#f06a8a]/20 border border-[#f06a8a]/40 px-4 py-2 text-sm font-semibold text-[#ffd1dc] transition-colors hover:bg-[#f06a8a]/30 whitespace-nowrap cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Play Song</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={songMuted ? 'Unmute song' : 'Mute song'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#faf4f0] hover:bg-white/10 cursor-pointer"
              >
                {songMuted ? (
                  <VolumeX className="h-4 w-4 text-[#b9a5ba]" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#e8b878]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => songInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[#b9a5ba] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <span>Change</span>
              </button>

              <button
                type="button"
                onClick={onRemoveSong}
                aria-label="Remove month song"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#b9a5ba] hover:border-[#f06a8a]/40 hover:text-[#f06a8a] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-[#b9a5ba]">
              Save an offline song for {monthName}. It stays stored on this device.
            </p>
            <button
              type="button"
              onClick={() => songInputRef.current?.click()}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-[#faf4f0] hover:bg-white/10 whitespace-nowrap cursor-pointer"
            >
              <Music className="h-4 w-4 text-[#f06a8a]" aria-hidden="true" />
              <span>Choose Song</span>
            </button>
          </div>
        )}

        <input
          ref={songInputRef}
          type="file"
          accept="audio/*"
          onChange={handleSongFileChange}
          className="hidden"
        />

        <audio
          ref={audioRef}
          loop
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>

      {/* Photo Lightbox */}
      {lightboxOpen && activeImageSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen preview"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImageSrc}
            alt={`${monthName} 2027 memory`}
            referrerPolicy="no-referrer"
            className="max-h-[88vh] max-w-full rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
};
