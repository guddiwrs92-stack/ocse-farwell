import { useEffect, useState } from 'react';

interface GameHudProps {
  stage: 'intro' | 'invitation';
  sfxMuted: boolean;
  musicOn: boolean;
  trackTitle: string;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onSwitchTrack: () => void;
  onReplayGift: () => void;
  scrollProgress: number;
  tiltNeedsPermission: boolean;
  onRequestTilt: () => void;
  toastMessage: string | null;
}

export default function GameHud({
  stage,
  sfxMuted,
  musicOn,
  trackTitle,
  onToggleSfx,
  onToggleMusic,
  onSwitchTrack,
  onReplayGift,
  scrollProgress,
  tiltNeedsPermission,
  onRequestTilt,
  toastMessage,
}: GameHudProps) {
  const [visibleToast, setVisibleToast] = useState<string | null>(null);

  useEffect(() => {
    setVisibleToast(toastMessage);
  }, [toastMessage]);

  return (
    <>
      {/* Top thin gold scroll-progress bar in Stage 2 */}
      {stage === 'invitation' && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2.5px] z-40 bg-[#e9ddff]/10 pointer-events-none"
        >
          <div
            className="h-full origin-left will-change-transform"
            style={{
              transform: `scaleX(${Math.max(0.02, Math.min(1, scrollProgress))})`,
              background: 'linear-gradient(90deg, #8b5cf6 0%, #d4af37 65%, #e9ddff 100%)',
            }}
          />
        </div>
      )}

      {/* Top-right luxury minimal controls */}
      <div className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-40 flex items-center gap-2">
        {stage === 'invitation' && tiltNeedsPermission && (
          <button
            type="button"
            onClick={onRequestTilt}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium tracking-wider uppercase border border-[#d4af37]/40 bg-[#12071f]/75 text-[#e9ddff] hover:border-[#d4af37] transition-colors cursor-pointer backdrop-blur-sm"
            title="Enable phone tilt parallax"
          >
            3D Tilt
          </button>
        )}

        <button
          type="button"
          onClick={onToggleSfx}
          aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="h-9 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium border border-[#d4af37]/35 bg-[#12071f]/75 text-[#e9ddff] hover:border-[#d4af37] transition-colors cursor-pointer backdrop-blur-sm"
        >
          <span aria-hidden="true">{sfxMuted ? '🔇' : '🔊'}</span>
          <span className="hidden sm:inline">{sfxMuted ? 'SFX Off' : 'SFX On'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicOn ? `Pause farewell music (${trackTitle})` : 'Play farewell music'}
          title={musicOn ? `Pause ${trackTitle}` : `Play ${trackTitle}`}
          className={`h-9 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer backdrop-blur-sm ${
            musicOn
              ? 'border-[#d4af37] bg-[#3a1670]/85 text-[#d4af37]'
              : 'border-[#d4af37]/35 bg-[#12071f]/75 text-[#e9ddff] hover:border-[#d4af37]'
          }`}
        >
          <span aria-hidden="true">🎵</span>
          <span className="hidden sm:inline">{musicOn ? trackTitle : 'Music'}</span>
        </button>

        {musicOn && (
          <button
            type="button"
            onClick={onSwitchTrack}
            aria-label="Switch farewell tune"
            title="Switch farewell tune"
            className="h-9 px-2.5 rounded-full flex items-center gap-1 text-xs font-medium border border-[#d4af37]/40 bg-[#12071f]/75 text-[#e9ddff] hover:border-[#d4af37] transition-colors cursor-pointer backdrop-blur-sm"
          >
            <span aria-hidden="true">⏭</span>
          </button>
        )}

        {stage === 'invitation' && (
          <button
            type="button"
            onClick={onReplayGift}
            aria-label="Replay 3D gift box intro"
            title="Replay 3D gift box intro"
            className="h-9 px-3 rounded-full flex items-center gap-1.5 text-xs font-medium border border-[#e9ddff]/25 bg-[#12071f]/75 text-[#e9ddff] hover:border-[#d4af37] transition-colors cursor-pointer backdrop-blur-sm"
          >
            <span aria-hidden="true">🎁</span>
            <span className="hidden sm:inline">Replay</span>
          </button>
        )}
      </div>

      {/* Subtle toast notification */}
      {visibleToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full border border-[#d4af37]/50 bg-[#12071f]/90 text-[#e9ddff] text-xs sm:text-sm tracking-wide shadow-2xl backdrop-blur-md pointer-events-none"
        >
          {visibleToast}
        </div>
      )}
    </>
  );
}
