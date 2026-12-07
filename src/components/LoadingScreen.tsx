import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

interface LoadingScreenProps {
  ready: boolean;
}

export default function LoadingScreen({ ready }: LoadingScreenProps) {
  const { progress, active } = useProgress();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMinTimeElapsed(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const loaded = ready && minTimeElapsed && (!active || progress >= 100);

  useEffect(() => {
    if (!loaded) return;
    const fadeTimer = window.setTimeout(() => setHidden(true), 420);
    return () => window.clearTimeout(fadeTimer);
  }, [loaded]);

  if (hidden) return null;

  const displayProgress = ready && !active ? 100 : Math.max(18, Math.round(progress));

  return (
    <div
      aria-hidden={loaded}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-400 pointer-events-none ${
        loaded ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 35%, #3a1670 0%, #12071f 75%)',
      }}
    >
      <div className="relative flex flex-col items-center gap-5">
        <span
          className="text-4xl select-none"
          style={{
            filter: 'drop-shadow(0 0 18px rgba(139, 92, 246, 0.7))',
            animation: 'floatGentle 2.4s ease-in-out infinite',
          }}
        >
          💜
        </span>
        <div className="w-40 h-[2px] rounded-full overflow-hidden bg-[#e9ddff]/15">
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{
              width: `${displayProgress}%`,
              background: 'linear-gradient(90deg, #8b5cf6, #d4af37)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
