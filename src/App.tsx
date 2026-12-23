import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import GameHud from './components/GameHud';
import InvitationOverlay from './components/InvitationOverlay';
import LoadingScreen from './components/LoadingScreen';
import StaticFallback from './components/StaticFallback';
import {
  cycleFarewellTrack,
  getCurrentTrack,
  setSfxMuted,
  toggleAmbientMusic,
} from './utils/audio';
import {
  detectInitialQuality,
  downgradeQualityTier,
  hasWebGLSupport,
  TIER_CONFIGS,
  type QualityTier,
} from './utils/quality';

const GiftBoxStage = lazy(() => import('./components/GiftBoxStage'));
const TheaterStage = lazy(() => import('./components/TheaterStage'));

export default function App() {
  const [mountedAfterPaint, setMountedAfterPaint] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [stage, setStage] = useState<'intro' | 'invitation'>('intro');
  const [qualityTier, setQualityTier] = useState<QualityTier>('low');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sfxMuted, setSfxMutedState] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [trackTitle, setTrackTitle] = useState(() => getCurrentTrack().title);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [tiltNeedsPermission, setTiltNeedsPermission] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const scrollProgressRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const toastTimerRef = useRef<number | null>(null);

  // Defer 3D scene initialization until after first paint for <2s 4G mobile FCP
  useEffect(() => {
    setWebglReady(hasWebGLSupport());
    setQualityTier(detectInitialQuality());

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    // Check if iOS DeviceOrientation permission is available
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (devOrient && typeof devOrient.requestPermission === 'function') {
      setTiltNeedsPermission(true);
    }

    const raf = requestAnimationFrame(() => {
      setMountedAfterPaint(true);
    });

    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener('change', onMqChange);
    };
  }, []);

  // Lock body scroll during Stage 1 Gift Box intro
  useEffect(() => {
    if (stage === 'intro' && webglReady) {
      document.body.classList.add('intro-locked');
    } else {
      document.body.classList.remove('intro-locked');
    }
    return () => document.body.classList.remove('intro-locked');
  }, [stage, webglReady]);

  // Track scroll progress (0..1) via GSAP ScrollTrigger or native fallback
  useEffect(() => {
    if (stage !== 'invitation') return;
    window.scrollTo({ top: 0 });
    scrollProgressRef.current = 0;
    setScrollProgress(0);

    let triggerKill: (() => void) | null = null;
    let cancelled = false;

    const updateFromWindow = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      setScrollProgress(p);
    };

    (async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const st = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            setScrollProgress(self.progress);
          },
        });
        triggerKill = () => st.kill();
      } catch {
        window.addEventListener('scroll', updateFromWindow, { passive: true });
        triggerKill = () => window.removeEventListener('scroll', updateFromWindow);
      }
    })();

    return () => {
      cancelled = true;
      triggerKill?.();
    };
  }, [stage]);

  // Non-iOS automatic DeviceOrientation tilt parallax in Stage 2
  useEffect(() => {
    if (stage !== 'invitation' || tiltNeedsPermission || reducedMotion) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      tiltRef.current.x = Math.max(-1, Math.min(1, e.gamma / 30));
      tiltRef.current.y = Math.max(-1, Math.min(1, (e.beta - 35) / 30));
    };
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [stage, tiltNeedsPermission, reducedMotion]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const handleDowngrade = useCallback(() => {
    setQualityTier((curr) => downgradeQualityTier(curr));
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxMutedState((prev) => {
      const next = !prev;
      setSfxMuted(next);
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    const playing = toggleAmbientMusic(!musicOn);
    setMusicOn(playing);
    if (playing) {
      showToast(`♪ Now playing: ${getCurrentTrack().title}`);
    }
  }, [musicOn, showToast]);

  const handleSwitchTrack = useCallback(() => {
    const next = cycleFarewellTrack();
    setTrackTitle(next.title);
    showToast(`♪ Now playing: ${next.title}`);
  }, [showToast]);

  const handleRequestTilt = useCallback(async () => {
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (devOrient?.requestPermission) {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') {
          setTiltNeedsPermission(false);
          showToast('3D phone tilt enabled ✨');
        }
      } catch {
        setTiltNeedsPermission(false);
      }
    }
  }, [showToast]);

  const handleDiscoEasterEgg = useCallback(() => {
    showToast('✨ Disco mode unlocked!');
  }, [showToast]);

  const tierConfig = TIER_CONFIGS[qualityTier];

  if (!webglReady) {
    return (
      <>
        <div className="cinema-vignette" aria-hidden="true" />
        <div className="film-grain" aria-hidden="true" />
        <StaticFallback />
      </>
    );
  }

  return (
    <div className="relative min-h-screen">
      <LoadingScreen ready={sceneReady} />

      <div className="cinema-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <GameHud
        stage={stage}
        sfxMuted={sfxMuted}
        musicOn={musicOn}
        trackTitle={trackTitle}
        onToggleSfx={handleToggleSfx}
        onToggleMusic={handleToggleMusic}
        onSwitchTrack={handleSwitchTrack}
        onReplayGift={() => setStage('intro')}
        scrollProgress={scrollProgress}
        tiltNeedsPermission={tiltNeedsPermission}
        onRequestTilt={handleRequestTilt}
        toastMessage={toastMessage}
      />

      {mountedAfterPaint && (
        <Suspense fallback={null}>
          {stage === 'intro' ? (
            <GiftBoxStage
              tierConfig={tierConfig}
              reducedMotion={reducedMotion}
              onDowngrade={handleDowngrade}
              onOpened={() => setStage('invitation')}
              onFirstFrame={() => setSceneReady(true)}
            />
          ) : (
            <>
              <TheaterStage
                tierConfig={tierConfig}
                reducedMotion={reducedMotion}
                scrollProgressRef={scrollProgressRef}
                tiltRef={tiltRef}
                onDowngrade={handleDowngrade}
                onDiscoEasterEgg={handleDiscoEasterEgg}
                onFirstFrame={() => setSceneReady(true)}
              />
              <InvitationOverlay reducedMotion={reducedMotion} onCelebrate={showToast} />
            </>
          )}
        </Suspense>
      )}
    </div>
  );
}
