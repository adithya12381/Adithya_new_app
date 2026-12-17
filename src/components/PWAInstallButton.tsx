import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#e8b878] px-4 py-2 text-xs font-semibold text-[#1a0d1e] transition-transform duration-150 hover:bg-[#f2c88f] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{isInstallable ? 'Install App' : 'Offline Install'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#1c121e] p-6 text-[#faf4f0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-[#e8b878]" aria-hidden="true" />
                <h3 className="font-display text-2xl font-semibold text-[#e8b878]">
                  Install as Offline App
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#b9a5ba] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm leading-relaxed text-[#e6d8e7]">
                <li>1. Open this app in <strong>Safari</strong> on iPhone or iPad.</li>
                <li>2. Tap the <strong>Share</strong> icon in the bottom toolbar.</li>
                <li>3. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>4. The app icon will appear on your home screen and work offline.</li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm leading-relaxed text-[#e6d8e7]">
                <li>1. Open this app in <strong>Chrome</strong> or <strong>Edge</strong> on Android or Desktop.</li>
                <li>2. Open the browser menu (<strong>⋮</strong>) in the top corner.</li>
                <li>3. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>4. All photos, songs, and special dates stay saved locally on the device offline.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-white/10 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
