import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react';
import {
  buildCalendarIcs,
  buildWhatsAppShareUrl,
  computeTimeLeft,
  DRESS_CODE_SWATCHES,
  END_TIME,
  START_TIME,
  START_TIME_DISPLAY,
  TIMELINE,
  type TimeLeft,
} from '../eventConfig';
import { playSoftChime } from '../utils/audio';
import MessageWall from './MessageWall';

interface InvitationOverlayProps {
  reducedMotion: boolean;
  onCelebrate: (message: string) => void;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

const HIGHLIGHTS = [
  { emoji: '🎁', label: 'Surprise Gifts', sub: null, note: 'Unwrap thoughtful keepsakes & surprises!' },
  { emoji: '🍕', label: 'Yummy Food', sub: null, note: 'Curated treats & festive bites await!' },
  { emoji: '👑', label: 'Mr. & Ms. Farewell', sub: 'Title Awards', note: 'Who will take home the crown?' },
  { emoji: '🎭', label: 'Entertainment', sub: null, note: 'Music, performances & unforgettable moments!' },
];

export default function InvitationOverlay({ reducedMotion, onCelebrate }: InvitationOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(computeTimeLeft);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const [burstPieces, setBurstPieces] = useState<ConfettiPiece[]>([]);
  const burstIdRef = useRef(0);

  // Live countdown timer
  useEffect(() => {
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // GSAP cinematic staggered text & scroll reveals
  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !containerRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        // Staggered top hero text sequence
        gsap.from('.hero-stagger', {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.24,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // Scroll-triggered section reveals
        gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((el) => {
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          });
        });
      }, containerRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reducedMotion]);

  const spawnBurst = (clientX: number, clientY: number) => {
    if (reducedMotion) return;
    const palette = ['#d4af37', '#8b5cf6', '#e9ddff'];
    const pieces: ConfettiPiece[] = Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.35;
      const dist = 36 + Math.random() * 54;
      return {
        id: ++burstIdRef.current,
        x: clientX,
        y: clientY,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 14,
        color: palette[i % palette.length],
      };
    });
    setBurstPieces((prev) => [...prev.slice(-28), ...pieces]);
    window.setTimeout(() => {
      const ids = new Set(pieces.map((p) => p.id));
      setBurstPieces((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 750);
  };

  const handleMedallionMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    e.currentTarget.style.transform = `perspective(520px) rotateX(${(-ny * 18).toFixed(2)}deg) rotateY(${(nx * 18).toFixed(2)}deg) scale(1.04)`;
  };

  const handleMedallionLeave = (e: MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = '';
  };

  const handleMedallionTouch = (idx: number, note: string, e: TouchEvent<HTMLButtonElement>) => {
    const touch = e.touches[0];
    if (touch) spawnBurst(touch.clientX, touch.clientY);
    setTappedIndex(idx);
    playSoftChime();
    onCelebrate(note);
    window.setTimeout(() => setTappedIndex((curr) => (curr === idx ? null : curr)), 650);
  };

  const handleMedallionClick = (idx: number, note: string, e: MouseEvent<HTMLButtonElement>) => {
    spawnBurst(e.clientX, e.clientY);
    setTappedIndex(idx);
    playSoftChime();
    onCelebrate(note);
    window.setTimeout(() => setTappedIndex((curr) => (curr === idx ? null : curr)), 650);
  };

  const handleDownloadCalendar = () => {
    const ics = buildCalendarIcs();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Farewell-Party-Batch-2026-27.ics';
    a.click();
    URL.revokeObjectURL(url);
    playSoftChime();
    onCelebrate('Saved to your calendar 📅');
  };

  const handleSeeYouThere = (e: MouseEvent<HTMLButtonElement>) => {
    setCelebrated(true);
    playSoftChime();
    spawnBurst(e.clientX, e.clientY);
    onCelebrate('See you on the purple carpet! 💜');
  };

  const whatsappUrl = buildWhatsAppShareUrl();

  return (
    <div ref={containerRef} className="relative z-10 pointer-events-none">
      {/* Lightweight 2D sparkle burst overlay on tap */}
      {burstPieces.length > 0 && (
        <div aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
          {burstPieces.map((p) => (
            <span
              key={p.id}
              className="fixed w-2 h-2 rounded-full"
              style={{
                left: p.x,
                top: p.y,
                backgroundColor: p.color,
                transform: `translate(${p.dx}px, ${p.dy}px) scale(0.2)`,
                opacity: 0,
                transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.7s ease-out',
                boxShadow: `0 0 8px ${p.color}`,
              }}
              ref={(el) => {
                if (el) {
                  requestAnimationFrame(() => {
                    el.style.transform = `translate(${p.dx}px, ${p.dy}px) scale(1)`;
                    el.style.opacity = '1';
                    requestAnimationFrame(() => {
                      el.style.opacity = '0';
                    });
                  });
                }
              }}
            />
          ))}
        </div>
      )}

      {/* SECTION 1: Curtains & Spotlight Hero Title */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center px-5 pt-16 pb-12 text-center">
        <div className="max-w-4xl mx-auto space-y-5">
          <p className="hero-stagger text-[11px] sm:text-xs tracking-[0.3em] uppercase text-[#e9ddff]/80">
            Orchids Central School of Excellence Presents
          </p>

          <div className="space-y-2 py-2">
            {/* 1. Lights */}
            <h2
              className="hero-stagger font-display text-3xl sm:text-5xl md:text-6xl tracking-[0.22em] uppercase text-[#e9ddff]"
              style={{
                textShadow: '0 0 24px rgba(212, 175, 55, 0.45), 0 0 48px rgba(139, 92, 246, 0.35)',
              }}
            >
              Lights
            </h2>

            {/* 2. Camera with sheen flash */}
            <div className="hero-stagger relative inline-block overflow-hidden px-4">
              <h2 className="font-display text-3xl sm:text-5xl md:text-6xl tracking-[0.22em] uppercase text-[#e9ddff]">
                Camera
              </h2>
              <span
                aria-hidden="true"
                className="animate-camera-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent -skew-x-12"
              />
            </div>

            {/* 3. Farewell (Grand 3D depth gold-purple title) */}
            <div className="hero-stagger pt-1">
              <h1 className="farewell-depth-title text-5xl sm:text-7xl md:text-8xl lg:text-9xl leading-none">
                Farewell
              </h1>
            </div>
          </div>

          <div className="hero-stagger w-28 h-px mx-auto bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />

          <p className="hero-stagger text-xs tracking-[0.26em] uppercase text-[#d4af37]/80 pt-6">
            Scroll to step onto the carpet ↓
          </p>
        </div>
      </section>

      {/* SECTION 2: Atmospheric Tagline */}
      <section className="min-h-[55dvh] flex items-center justify-center px-6 py-16 text-center">
        <div className="scroll-reveal max-w-2xl mx-auto luxury-card px-7 py-9 sm:px-12 sm:py-12 pointer-events-auto">
          <p className="italic text-xl sm:text-3xl font-light tracking-wide text-[#e9ddff] leading-relaxed">
            &ldquo;Over? No, just a new beginning differently.&rdquo;
          </p>
          <p className="mt-4 text-[11px] tracking-[0.25em] uppercase text-[#d4af37]/80">
            Hint: Tap the glowing disco ball overhead
          </p>
        </div>
      </section>

      {/* SECTION 3: Event Details Luxury Glass Card */}
      <section className="min-h-[75dvh] flex items-center justify-center px-5 py-14">
        <div className="scroll-reveal w-full max-w-lg luxury-card p-7 sm:p-10 text-center space-y-6 pointer-events-auto">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
              Official Invitation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#e9ddff] tracking-wide">
              Farewell Party
            </h2>
            <p className="text-sm tracking-[0.18em] uppercase text-[#e9ddff]/75">
              Batch 2026-27
            </p>
          </div>

          <div className="border-y border-[#d4af37]/25 py-6 space-y-4 text-left text-sm sm:text-base text-[#e9ddff]/95">
            <div className="flex items-start gap-3.5">
              <span aria-hidden="true" className="text-lg leading-snug">📅</span>
              <div>
                <span className="text-xs uppercase tracking-widest text-[#d4af37] block">Date</span>
                <span className="font-normal">26 December 2026</span>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span aria-hidden="true" className="text-lg leading-snug">🕚</span>
              <div>
                <span className="text-xs uppercase tracking-widest text-[#d4af37] block">Time</span>
                <span className="font-normal">
                  {START_TIME} to {END_TIME}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span aria-hidden="true" className="text-lg leading-snug">📍</span>
              <div>
                <span className="text-xs uppercase tracking-widest text-[#d4af37] block">Venue</span>
                <span className="font-normal">Orchids Central School of Excellence</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <button
              type="button"
              onClick={handleDownloadCalendar}
              className="px-6 py-3 rounded-full bg-[#d4af37] text-[#12071f] font-medium text-sm tracking-wide hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
            >
              Add to Calendar
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full border border-[#d4af37]/50 text-[#e9ddff] font-medium text-sm tracking-wide hover:border-[#d4af37] hover:bg-[#3a1670]/40 transition text-center"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 3B: Dress Code Card */}
      <section className="px-5 py-10 flex items-center justify-center">
        <div className="scroll-reveal w-full max-w-2xl luxury-card border border-[#d4af37]/40 p-7 sm:p-10 text-center space-y-6 pointer-events-auto">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
              Red Carpet Attire
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#e9ddff] tracking-wide">
              Dress Code
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 text-center pt-1">
            <div className="rounded-2xl border border-[#d4af37]/20 bg-[#12071f]/55 px-5 py-6 space-y-2">
              <span aria-hidden="true" className="text-4xl block">
                🤵
              </span>
              <p className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Boys</p>
              <h3 className="font-display text-xl text-[#e9ddff]">Formal Suit</h3>
              <p className="text-xs sm:text-sm text-[#e9ddff]/80 leading-relaxed">
                Sharp, classy &amp; ready for the red carpet
              </p>
            </div>

            <div className="rounded-2xl border border-[#d4af37]/20 bg-[#12071f]/55 px-5 py-6 space-y-2">
              <span aria-hidden="true" className="text-4xl block">
                👗
              </span>
              <p className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Girls</p>
              <h3 className="font-display text-xl text-[#e9ddff]">Saree</h3>
              <p className="text-xs sm:text-sm text-[#e9ddff]/80 leading-relaxed">
                Elegant, graceful &amp; in shades of purple if you like 💜
              </p>
            </div>
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#d4af37]/45 to-transparent" />

          <div className="space-y-3">
            <div className="flex items-center justify-center gap-3" aria-label="Suggested purple palette">
              {DRESS_CODE_SWATCHES.map((hex) => (
                <span
                  key={hex}
                  title={hex}
                  className="w-6 h-6 rounded-full border border-[#d4af37]/60 shadow-sm"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <p className="italic text-xs sm:text-sm text-[#e9ddff]/85">
              Let&apos;s make it a night to remember, dress to impress!
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3C: Event Timeline */}
      <section className="px-5 py-12 flex items-center justify-center">
        <div className="scroll-reveal w-full max-w-xl luxury-card p-7 sm:p-10 space-y-7 pointer-events-auto">
          <div className="text-center space-y-1.5">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
              Show Flow
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#e9ddff] tracking-wide">
              Event Timeline
            </h2>
          </div>

          <ol className="relative border-l border-[#d4af37]/35 ml-3 sm:ml-5 space-y-5 text-left">
            {TIMELINE.map((item) => (
              <li key={item.time} className="pl-6 relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.75)]"
                />
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#d4af37]">
                  {item.time}
                </p>
                <p className="text-sm sm:text-base text-[#e9ddff]/95 mt-0.5">{item.title}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION 4: 4 Highlight Medallions */}
      <section className="min-h-[75dvh] flex flex-col items-center justify-center px-5 py-16">
        <div className="scroll-reveal w-full max-w-4xl mx-auto text-center space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
              What Awaits You
            </p>
            <h2 className="font-display text-2xl sm:text-4xl text-[#e9ddff] tracking-wide">
              Evening Highlights
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 place-items-center pointer-events-auto">
            {HIGHLIGHTS.map((item, idx) => (
              <div key={item.label} className="flex flex-col items-center gap-3.5 w-full">
                <button
                  type="button"
                  onMouseMove={handleMedallionMove}
                  onMouseLeave={handleMedallionLeave}
                  onTouchStart={(e) => handleMedallionTouch(idx, item.note, e)}
                  onClick={(e) => handleMedallionClick(idx, item.note, e)}
                  aria-label={item.label}
                  className={`medallion-card ${tappedIndex === idx ? 'is-tapped' : ''}`}
                >
                  <span
                    className="medallion-emoji"
                    style={{ animationDelay: `${idx * 0.45}s` }}
                  >
                    {item.emoji}
                  </span>
                </button>
                <div className="space-y-0.5">
                  <p className="font-medium text-sm sm:text-base text-[#e9ddff]">{item.label}</p>
                  {item.sub && (
                    <p className="text-xs tracking-wider uppercase text-[#d4af37]">{item.sub}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Lightweight Message Wall (silently hidden if unavailable) */}
      <MessageWall onCelebrate={onCelebrate} />

      {/* SECTION 5: Live Countdown & Grand Finale Footer */}
      <footer className="min-h-[75dvh] flex flex-col items-center justify-center px-5 pt-12 pb-20 text-center">
        <div className="scroll-reveal w-full max-w-xl mx-auto luxury-card p-7 sm:p-11 space-y-8 pointer-events-auto">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
              Countdown To The Stage
            </p>
            <h2 className="font-display text-xl sm:text-2xl text-[#e9ddff]">
              26 December 2026 · {START_TIME_DISPLAY}
            </h2>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
            {[
              { label: 'Days', value: timeLeft.days },
              { label: 'Hours', value: timeLeft.hours },
              { label: 'Minutes', value: timeLeft.minutes },
              { label: 'Seconds', value: timeLeft.seconds },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-xl border border-[#d4af37]/30 bg-[#12071f]/75 py-3.5 px-2"
              >
                <div className="font-display text-2xl sm:text-4xl text-[#d4af37] tabular-nums">
                  {String(unit.value).padStart(2, '0')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#e9ddff]/70 mt-1">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          <p className="text-base sm:text-lg text-[#e9ddff]/90 leading-relaxed">
            Come, let&apos;s make the last memories unforgettable 💜
          </p>

          <div>
            <button
              type="button"
              onClick={handleSeeYouThere}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#d4af37] text-[#12071f] font-semibold text-sm sm:text-base tracking-wide hover:brightness-110 active:scale-[0.98] transition shadow-xl cursor-pointer"
            >
              {celebrated ? 'Can’t wait to celebrate with you! 💜' : 'See you there!'}
            </button>
          </div>

          <p className="text-xs tracking-[0.28em] uppercase text-[#d4af37]/80 pt-1">
            Batch 2026-27
          </p>
        </div>
      </footer>
    </div>
  );
}
