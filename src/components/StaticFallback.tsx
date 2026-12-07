import { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_DATE = new Date('2026-12-26T11:00:00').getTime();

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_DATE - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function StaticFallback() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(computeTimeLeft);
  const [celebrated, setCelebrated] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleDownloadIcs = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Batch 2026-27//Farewell Party//EN',
      'BEGIN:VEVENT',
      'DTSTART:20261226T053000Z',
      'DTEND:20261226T083000Z',
      'SUMMARY:Farewell Party - Batch 2026-27',
      'DESCRIPTION:Over? No, just a new beginning differently. Come, let\'s make the last memories unforgettable.',
      'LOCATION:Orchids Central School of Excellence',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Farewell-Party-Batch-2026-27.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    "You're invited to the Farewell Party · Batch 2026-27!\nDate: 26 December 2026\nTime: 11 AM to 2 PM\nVenue: Orchids Central School of Excellence\n" +
      window.location.href
  )}`;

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
          <p>🕚 <strong className="font-medium text-[#d4af37]">Time:</strong> 11 AM to 2 PM</p>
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
