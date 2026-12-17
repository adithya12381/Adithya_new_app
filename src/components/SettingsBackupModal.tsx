import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  HardDrive,
  ImagePlus,
  RotateCcw,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { CoupleProfile, DEFAULT_COUPLE_PROFILE } from '../data/calendar2027';

interface SettingsBackupModalProps {
  open: boolean;
  profile: CoupleProfile;
  customEmblemUrl: string | null;
  onClose: () => void;
  onSaveProfile: (next: CoupleProfile) => void;
  onUploadEmblem: (file: File) => void;
  onResetEmblem: () => void;
  onExportBackup: (includeMedia: boolean) => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
}

export const SettingsBackupModal: React.FC<SettingsBackupModalProps> = ({
  open,
  profile,
  customEmblemUrl,
  onClose,
  onSaveProfile,
  onUploadEmblem,
  onResetEmblem,
  onExportBackup,
  onImportBackup,
}) => {
  const [draft, setDraft] = useState<CoupleProfile>(profile);
  const [storageText, setStorageText] = useState<string>('Calculating device storage...');
  const [busy, setBusy] = useState(false);

  const emblemInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(profile);

    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage
        .estimate()
        .then(({ usage, quota }) => {
          const usedMb = ((usage || 0) / (1024 * 1024)).toFixed(1);
          const quotaGb = quota ? (quota / (1024 * 1024 * 1024)).toFixed(1) : null;
          setStorageText(
            quotaGb
              ? `${usedMb} MB used locally (${quotaGb} GB browser offline quota)`
              : `${usedMb} MB used locally on this device`
          );
        })
        .catch(() => setStorageText('Stored locally in browser IndexedDB'));
    } else {
      setStorageText('Stored locally on this device');
    }
  }, [open, profile]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      recipientName: draft.recipientName.trim() || DEFAULT_COUPLE_PROFILE.recipientName,
      senderName: draft.senderName.trim() || DEFAULT_COUPLE_PROFILE.senderName,
      relationshipStartDate:
        draft.relationshipStartDate || DEFAULT_COUPLE_PROFILE.relationshipStartDate,
      birthdayTitle: draft.birthdayTitle.trim() || DEFAULT_COUPLE_PROFILE.birthdayTitle,
      birthdayLetter: draft.birthdayLetter.trim() || DEFAULT_COUPLE_PROFILE.birthdayLetter,
    });
    onClose();
  };

  const handleExportClick = async (includeMedia: boolean) => {
    setBusy(true);
    try {
      await onExportBackup(includeMedia);
    } finally {
      setBusy(false);
    }
  };

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await onImportBackup(file);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 sm:items-center sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-white/15 bg-[#1c121e] p-5 sm:p-6 text-[#faf4f0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#e8b878]">
              Personalize & Offline Vault
            </h2>
            <p className="text-xs text-[#b9a5ba]">
              Customize her birthday gift and back up everything offline
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#b9a5ba] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* App Portrait Emblem Customization */}
        <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#241727] p-3.5">
          <div className="flex items-center gap-3">
            <img
              src={customEmblemUrl || '/src/assets/images/romantic_calendar_icon_1797497176677.jpg'}
              alt="Calendar app emblem"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl border border-[#e8b878]/40 object-cover"
            />
            <div>
              <p className="text-sm font-medium text-[#faf4f0]">App Header Emblem</p>
              <p className="text-xs text-[#b9a5ba]">Optional custom photo in the header</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={emblemInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadEmblem(f);
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => emblemInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#e8b878]" aria-hidden="true" />
              <span>Change</span>
            </button>
            {customEmblemUrl && (
              <button
                type="button"
                onClick={onResetEmblem}
                title="Reset to default emblem"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-white/10 text-[#b9a5ba] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="recipient-name"
                className="mb-1 block text-xs font-medium text-[#b9a5ba]"
              >
                Her Name
              </label>
              <input
                id="recipient-name"
                type="text"
                value={draft.recipientName}
                onChange={(e) => setDraft({ ...draft, recipientName: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3 py-2 text-sm text-[#faf4f0] focus:border-[#e8b878] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sender-name"
                className="mb-1 block text-xs font-medium text-[#b9a5ba]"
              >
                Your Signature
              </label>
              <input
                id="sender-name"
                type="text"
                value={draft.senderName}
                onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3 py-2 text-sm text-[#faf4f0] focus:border-[#e8b878] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="start-date"
                className="mb-1 block text-xs font-medium text-[#b9a5ba]"
              >
                Our Start Date (Days Counter)
              </label>
              <input
                id="start-date"
                type="date"
                value={draft.relationshipStartDate}
                onChange={(e) =>
                  setDraft({ ...draft, relationshipStartDate: e.target.value })
                }
                className="font-mono-tabular w-full rounded-xl border border-white/12 bg-[#130b15] px-3 py-2 text-sm text-[#faf4f0] focus:border-[#e8b878] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="birthday-title"
                className="mb-1 block text-xs font-medium text-[#b9a5ba]"
              >
                July 6 Gift Headline
              </label>
              <input
                id="birthday-title"
                type="text"
                value={draft.birthdayTitle}
                onChange={(e) => setDraft({ ...draft, birthdayTitle: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3 py-2 text-sm text-[#faf4f0] focus:border-[#e8b878] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="birthday-letter"
              className="mb-1 block text-xs font-medium text-[#b9a5ba]"
            >
              July 6 Birthday Love Letter
            </label>
            <textarea
              id="birthday-letter"
              rows={4}
              value={draft.birthdayLetter}
              onChange={(e) => setDraft({ ...draft, birthdayLetter: e.target.value })}
              className="w-full rounded-xl border border-white/12 bg-[#130b15] px-3 py-2 text-sm leading-relaxed text-[#faf4f0] focus:border-[#e8b878] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#e8b878] py-2.5 text-sm font-semibold text-[#1a0d1e] hover:bg-[#f2c88f] cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Personalization</span>
          </button>
        </form>

        {/* Backup & Restore Section */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#faf4f0]">
              Offline Backup & Restore
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#b9a5ba]">
              <HardDrive className="h-3.5 w-3.5 text-[#e8b878]" aria-hidden="true" />
              <span>{storageText}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleExportClick(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#e8b878]/35 bg-[#e8b878]/10 px-3 py-2 text-xs font-medium text-[#e8b878] hover:bg-[#e8b878]/20 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Backup</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleExportClick(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[#faf4f0] hover:bg-white/10 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Notes Only</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => importInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[#faf4f0] hover:bg-white/10 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore File</span>
            </button>
          </div>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportChange}
            className="hidden"
          />
          <p className="mt-2 text-xs text-[#9f89a1]">
            Full Backup exports all special dates, locks, settings, photos, and songs into a single offline file.
          </p>
        </div>
      </div>
    </div>
  );
};
