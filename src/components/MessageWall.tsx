import { useEffect, useState, type FormEvent } from 'react';
import { APPS_SCRIPT_URL } from '../eventConfig';

interface WallMessage {
  id: string;
  text: string;
  timestamp?: string;
}

interface MessageWallProps {
  onCelebrate?: (message: string) => void;
}

const STORAGE_KEY = 'farewell_message_wall_v1';

const SAMPLE_MESSAGES: WallMessage[] = [
  { id: 'sample-1', text: 'Thank you for the best school days 💜' },
  { id: 'sample-2', text: 'Seniors, we will miss you!' },
  { id: 'sample-3', text: 'Batch 2026-27 forever' },
];

function readStoredMessages(): WallMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is WallMessage =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as WallMessage).id === 'string' &&
          typeof (m as WallMessage).text === 'string' &&
          (m as WallMessage).text.trim().length > 0
      )
      .slice(0, 10);
  } catch {
    return [];
  }
}

function getLocalMessagesWithSamples(): WallMessage[] {
  const stored = readStoredMessages();
  return [...stored, ...SAMPLE_MESSAGES].slice(0, 10);
}

export default function MessageWall({ onCelebrate }: MessageWallProps) {
  const [messages, setMessages] = useState<WallMessage[]>(() =>
    APPS_SCRIPT_URL ? [] : getLocalMessagesWithSamples()
  );
  const [input, setInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!APPS_SCRIPT_URL) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    (async () => {
      try {
        const sep = APPS_SCRIPT_URL.includes('?') ? '&' : '?';
        const res = await fetch(`${APPS_SCRIPT_URL}${sep}action=messages`, {
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);
        if (!res.ok) throw new Error('Failed to load messages');

        const data = (await res.json()) as unknown;
        const rawList: unknown[] = Array.isArray(data)
          ? data
          : typeof data === 'object' &&
              data !== null &&
              Array.isArray((data as { messages?: unknown[] }).messages)
            ? (data as { messages: unknown[] }).messages
            : [];

        const normalized: WallMessage[] = rawList
          .map((item, idx): WallMessage | null => {
            if (typeof item === 'string') {
              const trimmed = item.trim().slice(0, 100);
              return trimmed ? { id: `msg-${idx}`, text: trimmed } : null;
            }
            if (typeof item === 'object' && item !== null) {
              const obj = item as { id?: string; message?: string; text?: string; timestamp?: string };
              const text = String(obj.message ?? obj.text ?? '').trim().slice(0, 100);
              if (!text) return null;
              return {
                id: obj.id ?? `msg-${idx}`,
                text,
                timestamp: obj.timestamp,
              };
            }
            return null;
          })
          .filter((item): item is WallMessage => item !== null)
          .slice(-10)
          .reverse();

        setMessages(normalized.length > 0 ? normalized : SAMPLE_MESSAGES);
      } catch {
        window.clearTimeout(timeoutId);
        setMessages(getLocalMessagesWithSamples());
      }
    })();

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim().slice(0, 100);
    if (!trimmed || submitting) return;

    const newMessage: WallMessage = {
      id: `local-${Date.now()}`,
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    if (!APPS_SCRIPT_URL) {
      const updatedStored = [newMessage, ...readStoredMessages()].slice(0, 10);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStored));
      } catch {
        // Ignore storage quota errors
      }
      setMessages([...updatedStored, ...SAMPLE_MESSAGES].slice(0, 10));
      setInput('');
      onCelebrate?.('Your wish was added 💜');
      return;
    }

    setSubmitting(true);
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'addMessage',
          message: trimmed,
          timestamp: newMessage.timestamp,
        }),
      });
      setMessages((prev) => [newMessage, ...prev].slice(0, 10));
      setInput('');
      onCelebrate?.('Your wish was added 💜');
    } catch {
      onCelebrate?.('Could not send note right now');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="px-5 py-10">
      <div className="scroll-reveal w-full max-w-3xl mx-auto luxury-card p-6 sm:p-8 space-y-5 pointer-events-auto">
        <div className="text-center space-y-1">
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4af37]">
            Leave A Note
          </p>
          <h2 className="font-display text-xl sm:text-2xl text-[#e9ddff]">
            Message Wall
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              maxLength={100}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a short farewell wish..."
              aria-label="Write a short farewell wish (max 100 characters)"
              className="w-full rounded-full border border-[#d4af37]/35 bg-[#12071f]/80 px-4 py-2.5 pr-14 text-sm text-[#e9ddff] placeholder:text-[#e9ddff]/45 focus:outline-none focus:border-[#d4af37]"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-[#e9ddff]/50 tabular-nums">
              {input.length}/100
            </span>
          </div>
          <button
            type="submit"
            disabled={submitting || !input.trim()}
            className="px-5 py-2.5 rounded-full bg-[#d4af37] text-[#12071f] font-medium text-sm tracking-wide hover:brightness-110 disabled:opacity-50 transition cursor-pointer shrink-0"
          >
            {submitting ? 'Sending...' : 'Post'}
          </button>
        </form>

        {messages.length > 0 && (
          <div className="flex overflow-x-auto gap-3 pb-2 snap-x snap-mandatory">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="snap-start shrink-0 w-56 sm:w-64 rounded-xl border border-[#d4af37]/25 bg-[#12071f]/75 p-4 text-left flex flex-col justify-between gap-2"
              >
                <p className="text-xs sm:text-sm text-[#e9ddff]/90 leading-relaxed break-words">
                  &ldquo;{msg.text}&rdquo;
                </p>
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#d4af37]/75">
                  Batch 2026-27
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
