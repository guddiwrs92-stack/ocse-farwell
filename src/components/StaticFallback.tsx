import { useEffect, useState } from 'react';
import {
  buildCalendarIcs,
  buildWhatsAppShareUrl,
  computeTimeLeft,
  DRESS_CODE_SWATCHES,
  END_TIME,
  START_TIME,
  TIMELINE,
  type TimeLeft,
} from '../eventConfig';
import MessageWall from './MessageWall';

export default function StaticFallback() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(computeTimeLeft);
  const [celebrated, setCelebrated] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleDownloadIcs = () => {
    const ics = buildCalendarIcs();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Farewell-Party-Batch-2026-27.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = buildWhatsAppShareUrl();

  const highlights = [
    { emoji: '🎁', label: 'Surprise Gifts', sub: null },
    { emoji: '🍕', label: 'Yummy Food', sub: null },
    { emoji: '👑', label: 'Mr. & Ms. Farewell', sub: 'Title Awards' },
    { emoji: '🎭', label: 'Entertainment', sub: null },
  ];

  return (
    <main className="relative min-h-screen px-5 py-14 flex flex-col items-center text-center gap-14 max-w-4xl mx-auto">
      <section className="pt-8 space-y-4">
        <p className="text-xs sm:text-sm tracking-[0.28em] uppercase text-[#e9ddff]/75">
          Orchids Central School of Excellence Presents
        </p>
        <div className="space-y-1">
          <h2 className="font-display text-3xl sm:text-5xl text-[#e9ddff] tracking-widest uppercase">
            Lights
          </h2>
          <h2 className="font-display text-3xl sm:text-5xl text-[#e9ddff] tracking-widest uppercase">
            Camera
          </h2>
          <h1 className="farewell-depth-title text-5xl sm:text-7xl md:text-8xl leading-none py-2">
            Farewell
          </h1>
        </div>
        <div className="w-24 h-px mx-auto bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />
        <p className="italic text-base sm:text-xl text-[#e9ddff]/90 pt-3">
          &ldquo;Over? No, just a new beginning differently.&rdquo;
        </p>
      </section>

      <section className="w-full max-w-lg luxury-card p-7 sm:p-10 space-y-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.25em] uppercase text-[#d4af37]">You Are Cordially Invited</p>
          <h2 className="font-display text-2xl sm:text-3xl text-[#e9ddff]">Farewell Party</h2>
          <p className="text-sm text-[#e9ddff]/75">Batch 2026-27</p>
        </div>

        <div className="space-y-3 text-sm sm:text-base text-[#e9ddff]/95 text-left border-y border-[#d4af37]/20 py-5">
          <p>📅 <strong className="font-medium text-[#d4af37]">Date:</strong> 26 December 2026</p>
          <p>🕚 <strong className="font-medium text-[#d4af37]">Time:</strong> {START_TIME} to {END_TIME}</p>
          <p>📍 <strong className="font-medium text-[#d4af37]">Venue:</strong> Orchids Central School of Excellence</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="px-6 py-3 rounded-full bg-[#d4af37] text-[#12071f] font-medium text-sm tracking-wide hover:brightness-110 transition cursor-pointer"
          >
            Add to Calendar
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full border border-[#d4af37]/50 text-[#e9ddff] font-medium text-sm tracking-wide hover:border-[#d4af37] transition"
          >
            Share on WhatsApp
          </a>
        </div>
      </section>

      <section className="w-full max-w-2xl luxury-card border border-[#d4af37]/40 p-7 sm:p-10 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl text-[#e9ddff]">Dress Code</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
          <div className="rounded-2xl border border-[#d4af37]/20 bg-[#12071f]/55 px-5 py-6 space-y-2">
            <span aria-hidden="true" className="text-4xl block">🤵</span>
            <p className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Boys</p>
            <h3 className="font-display text-xl text-[#e9ddff]">Formal Suit</h3>
            <p className="text-xs sm:text-sm text-[#e9ddff]/80">
              Sharp, classy &amp; ready for the red carpet
            </p>
          </div>
          <div className="rounded-2xl border border-[#d4af37]/20 bg-[#12071f]/55 px-5 py-6 space-y-2">
            <span aria-hidden="true" className="text-4xl block">👗</span>
            <p className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Girls</p>
            <h3 className="font-display text-xl text-[#e9ddff]">Saree</h3>
            <p className="text-xs sm:text-sm text-[#e9ddff]/80">
              Elegant, graceful &amp; in shades of purple if you like 💜
            </p>
          </div>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#d4af37]/45 to-transparent" />
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            {DRESS_CODE_SWATCHES.map((hex) => (
              <span
                key={hex}
                className="w-6 h-6 rounded-full border border-[#d4af37]/60"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <p className="italic text-xs sm:text-sm text-[#e9ddff]/85">
            Let&apos;s make it a night to remember, dress to impress!
          </p>
        </div>
      </section>

      <section className="w-full max-w-xl luxury-card p-7 sm:p-10 space-y-6 text-left">
        <h2 className="font-display text-2xl sm:text-3xl text-[#e9ddff] text-center">Event Timeline</h2>
        <ol className="relative border-l border-[#d4af37]/35 ml-3 space-y-5">
          {TIMELINE.map((item) => (
            <li key={item.time} className="pl-6 relative">
              <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#d4af37]" />
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#d4af37]">{item.time}</p>
              <p className="text-sm sm:text-base text-[#e9ddff]/95 mt-0.5">{item.title}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="w-full grid grid-cols-2 md:grid-cols-4 gap-6 place-items-center">
        {highlights.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-3">
            <div className="medallion-card">
              <span className="medallion-emoji">{item.emoji}</span>
            </div>
            <div>
              <p className="font-medium text-sm sm:text-base text-[#e9ddff]">{item.label}</p>
              {item.sub && <p className="text-xs text-[#d4af37]">{item.sub}</p>}
            </div>
          </div>
        ))}
      </section>

      <div className="w-full">
        <MessageWall />
      </div>

      <footer className="w-full space-y-6 pb-12">
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto">
          {[
            { label: 'Days', value: timeLeft.days },
            { label: 'Hours', value: timeLeft.hours },
            { label: 'Minutes', value: timeLeft.minutes },
            { label: 'Seconds', value: timeLeft.seconds },
          ].map((unit) => (
            <div key={unit.label} className="luxury-card py-3 px-2 rounded-xl">
              <div className="font-display text-xl sm:text-3xl text-[#d4af37]">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#e9ddff]/70">
                {unit.label}
              </div>
            </div>
          ))}
        </div>

        <p className="text-base sm:text-lg text-[#e9ddff]/90">
          Come, let&apos;s make the last memories unforgettable 💜
        </p>

        <button
          type="button"
          onClick={() => setCelebrated(true)}
          className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#d4af37] text-[#12071f] font-semibold tracking-wide cursor-pointer"
        >
          {celebrated ? 'Can’t wait to celebrate with you! 💜' : 'See you there!'}
        </button>

        <p className="text-xs tracking-[0.28em] uppercase text-[#d4af37]/80">Batch 2026-27</p>
      </footer>
    </main>
  );
}
