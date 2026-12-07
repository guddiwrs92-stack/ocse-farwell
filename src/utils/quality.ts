export type QualityTier = 'low' | 'medium' | 'high';

export interface TierConfig {
  tier: QualityTier;
  maxDpr: number;
  particleCount: number;
  confettiCount: number;
  starsCount: number;
  balloonsCount: number;
  shadows: boolean;
  reflectiveFloor: boolean;
  hdri: boolean;
  postProcessing: 'none' | 'bloom' | 'full';
  antialias: boolean;
}

export const TIER_CONFIGS: Record<QualityTier, TierConfig> = {
  low: {
    tier: 'low',
    maxDpr: 1.25,
    particleCount: 140,
    confettiCount: 45,
    starsCount: 18,
    balloonsCount: 2,
    shadows: false,
    reflectiveFloor: false,
    hdri: false,
    postProcessing: 'none',
    antialias: false,
  },
  medium: {
    tier: 'medium',
    maxDpr: 1.5,
    particleCount: 380,
    confettiCount: 85,
    starsCount: 36,
    balloonsCount: 4,
    shadows: false,
    reflectiveFloor: false,
    hdri: true,
    postProcessing: 'bloom',
    antialias: true,
  },
  high: {
    tier: 'high',
    maxDpr: 2,
    particleCount: 700,
    confettiCount: 150,
    starsCount: 60,
    balloonsCount: 6,
    shadows: true,
    reflectiveFloor: true,
    hdri: true,
    postProcessing: 'full',
    antialias: true,
  },
};

export function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function isSoftwareRenderer(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function detectInitialQuality(): QualityTier {
  if (typeof window === 'undefined') return 'low';
  if (isSoftwareRenderer()) return 'low';

  const width = window.innerWidth;
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (width < 768 || cores <= 4 || memory <= 3) {
    return 'low';
  }
  if (isTouch || width < 1100 || cores <= 6 || memory <= 4) {
    return 'medium';
  }
  return 'high';
}

export function downgradeQualityTier(current: QualityTier): QualityTier {
  if (current === 'high') return 'medium';
  if (current === 'medium') return 'low';
  return 'low';
}
