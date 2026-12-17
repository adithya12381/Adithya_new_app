import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Heart, MailOpen, Sparkles, X } from 'lucide-react';
import { CoupleProfile } from '../data/calendar2027';

interface BirthdayModalProps {
  open: boolean;
  profile: CoupleProfile;
  onClose: () => void;
  onGoToJuly: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vr: number;
}

export const BirthdayModal: React.FC<BirthdayModalProps> = ({
  open,
  profile,
  onClose,
  onGoToJuly,
}) => {
  const [letterOpened, setLetterOpened] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) {
      setLetterOpened(false);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#f06a8a', '#e8b878', '#ffd1dc', '#f7d8a8'];
    const particles: Particle[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: 0.9 + Math.random() * 1.4,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.45 + Math.random() * 0.45,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.04,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />

      <div
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#e8b878]/30 bg-[#1c121e] text-[#faf4f0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Cover Image */}
        <div className="relative h-52 w-full overflow-hidden bg-[#130b15]">
          <img
            src="/src/assets/images/birthday_keepsake_cover_1797497178639.jpg"
            alt="Birthday roses and candlelight"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c121e] via-[#1c121e]/45 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close birthday surprise"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <p className="text-xs font-medium text-[#e8b878]">
              July 6, 2027 · Birthday Keepsake
            </p>
            <h2 className="font-display mt-0.5 text-3xl font-semibold text-white text-balance">
              {profile.birthdayTitle}
            </h2>
          </div>
        </div>

        <div className="p-6">
          {!letterOpened ? (
            <div className="rounded-2xl border border-white/10 bg-[#241727] p-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f06a8a]/20 text-[#f06a8a]">
                <Heart className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm text-[#d6c2d7]">
                A personal birthday letter saved offline just for{' '}
                <strong className="text-[#faf4f0]">{profile.recipientName}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setLetterOpened(true)}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#f06a8a] px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:bg-[#ff7d9b] active:scale-[0.98] cursor-pointer"
              >
                <MailOpen className="h-4 w-4" aria-hidden="true" />
                <span>Open Birthday Letter</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#e8b878]/20 bg-[#241727] p-5">
                <p className="font-display text-lg leading-relaxed text-[#faf4f0] italic">
                  Dearest {profile.recipientName},
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#e6d8e7]">
                  {profile.birthdayLetter}
                </p>
                <p className="font-display mt-4 text-right text-lg font-semibold text-[#e8b878]">
                  — {profile.senderName}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onGoToJuly();
                    onClose();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-[#faf4f0] hover:bg-white/10 cursor-pointer"
                >
                  <Calendar className="h-4 w-4 text-[#e8b878]" aria-hidden="true" />
                  <span>View July 2027</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#e8b878] px-5 py-2 text-sm font-semibold text-[#1a0d1e] hover:bg-[#f2c88f] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
