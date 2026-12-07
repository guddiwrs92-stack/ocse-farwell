import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  AdaptiveDpr,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  PerformanceMonitor,
} from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { TierConfig } from '../utils/quality';
import { playSoftChime } from '../utils/audio';
import {
  getCarpetTexture,
  getDiscoTexture,
  getGlowTexture,
  getRayTexture,
  getVelvetBumpTexture,
} from '../utils/proceduralTextures';

interface TheaterStageProps {
  tierConfig: TierConfig;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
  tiltRef: MutableRefObject<{ x: number; y: number }>;
  onDowngrade: () => void;
  onDiscoEasterEgg: () => void;
  onFirstFrame?: () => void;
}

interface TheaterSceneProps extends TheaterStageProps {
  discoBoostUntilRef: MutableRefObject<number>;
}

const BALLOON_COLORS = ['#8b5cf6', '#3a1670', '#d4af37', '#e9ddff'];

function TheaterScene({
  tierConfig,
  reducedMotion,
  scrollProgressRef,
  tiltRef,
  discoBoostUntilRef,
  onDiscoEasterEgg,
  onFirstFrame,
}: TheaterSceneProps) {
  const { camera, pointer, invalidate } = useThree();
  const leftCurtainRef = useRef<THREE.Mesh>(null);
  const rightCurtainRef = useRef<THREE.Mesh>(null);
  const discoBallRef = useRef<THREE.Mesh>(null);
  const spotLeftRef = useRef<THREE.Mesh>(null);
  const spotRightRef = useRef<THREE.Mesh>(null);
  const spotLeftMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const spotRightMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const auroraRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);
  const stanchionPostsRef = useRef<THREE.InstancedMesh>(null);
  const stanchionOrbsRef = useRef<THREE.InstancedMesh>(null);
  const balloonsRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.InstancedMesh>(null);

  const curtainProgressRef = useRef(0);
  const firstFrameFiredRef = useRef(false);
  const smoothScrollRef = useRef(0);

  const textures = useMemo(() => {
    return {
      carpet: getCarpetTexture(),
      disco: getDiscoTexture(),
      glow: getGlowTexture(),
      ray: getRayTexture(),
      velvetBump: getVelvetBumpTexture(),
    };
  }, []);

  // Starfield sky dome
  const starfieldGeo = useMemo(() => {
    const count = tierConfig.tier === 'low' ? 180 : tierConfig.tier === 'medium' ? 340 : 560;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 24 + Math.random() * 14;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = 2 + r * Math.cos(phi);
      positions[i * 3 + 2] = -4 + r * Math.sin(phi) * Math.sin(theta) * 0.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [tierConfig.tier]);

  // Dust particles along the aisle
  const dustData = useMemo(() => {
    const count = tierConfig.particleCount;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = 0.3 + Math.random() * 6.5;
      positions[i * 3 + 2] = -3 + Math.random() * 24;
      speeds[i] = 0.15 + Math.random() * 0.35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, speeds, count };
  }, [tierConfig.particleCount]);

  // Procedural soft purple aurora shader material
  const auroraMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color('#3a1670') },
        uColorB: { value: new THREE.Color('#8b5cf6') },
        uColorC: { value: new THREE.Color('#d4af37') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          pos.y += sin(uv.x * 6.2831 + 1.2) * 0.65;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        varying vec2 vUv;
        void main() {
          float wave = 0.5 + 0.5 * sin(vUv.x * 7.5 - uTime * 0.45 + vUv.y * 3.0);
          float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float sideFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
          vec3 col = mix(uColorA, uColorB, wave);
          col = mix(col, uColorC, smoothstep(0.75, 1.0, wave) * 0.35);
          float alpha = verticalFade * sideFade * (0.22 + 0.22 * wave);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      starfieldGeo.dispose();
      dustData.geo.dispose();
      auroraMaterial.dispose();
    };
  }, [starfieldGeo, dustData, auroraMaterial]);

  // Stanchions along both sides of the purple carpet (instanced)
  const stanchionCount = 12;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    if (!stanchionPostsRef.current || !stanchionOrbsRef.current) return;
    let idx = 0;
    for (let side of [-1, 1]) {
      for (let row = 0; row < 6; row++) {
        const x = side * 2.15;
        const z = 16.5 - row * 3.2;

        dummy.position.set(x, 0.48, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        stanchionPostsRef.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 1.02, z);
        dummy.updateMatrix();
        stanchionOrbsRef.current.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    stanchionPostsRef.current.instanceMatrix.needsUpdate = true;
    stanchionOrbsRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  // Floating Balloons & Floating Star Medallions metadata
  const balloonItems = useMemo(() => {
    const items: { base: THREE.Vector3; speed: number; phase: number; color: THREE.Color }[] = [];
    for (let i = 0; i < tierConfig.balloonsCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      items.push({
        base: new THREE.Vector3(
          side * (2.6 + (i % 3) * 0.9),
          1.7 + (i % 3) * 0.75,
          13 - i * 2.4
        ),
        speed: 0.7 + (i % 4) * 0.18,
        phase: i * 1.15,
        color: new THREE.Color(BALLOON_COLORS[i % BALLOON_COLORS.length]),
      });
    }
    return items;
  }, [tierConfig.balloonsCount]);

  useEffect(() => {
    if (!balloonsRef.current) return;
    balloonItems.forEach((b, i) => {
      balloonsRef.current!.setColorAt(i, b.color);
    });
    if (balloonsRef.current.instanceColor) {
      balloonsRef.current.instanceColor.needsUpdate = true;
    }
  }, [balloonItems]);

  const starItems = useMemo(() => {
    const items: { base: THREE.Vector3; speed: number; phase: number; scale: number }[] = [];
    for (let i = 0; i < tierConfig.starsCount; i++) {
      items.push({
        base: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          1.1 + Math.random() * 5.2,
          -2 + Math.random() * 19
        ),
        speed: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        scale: 0.08 + Math.random() * 0.1,
      });
    }
    return items;
  }, [tierConfig.starsCount]);

  // Ensure reduced-motion scroll invalidation works when frameloop='demand'
  useEffect(() => {
    if (!reducedMotion) return;
    const onScroll = () => invalidate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion, invalidate]);

  useFrame((state, rawDelta) => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame?.();
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Scroll-driven Camera Journey along the Purple Carpet toward the Stage
    smoothScrollRef.current = THREE.MathUtils.damp(
      smoothScrollRef.current,
      scrollProgressRef.current,
      5.5,
      dt
    );
    const p = smoothScrollRef.current;

    const parallaxX = reducedMotion
      ? 0
      : THREE.MathUtils.clamp(pointer.x * 0.55 + tiltRef.current.x * 0.65, -0.9, 0.9);
    const parallaxY = reducedMotion
      ? 0
      : THREE.MathUtils.clamp(pointer.y * 0.25 + tiltRef.current.y * 0.35, -0.45, 0.45);

    const targetCamX = Math.sin(p * Math.PI) * 0.28 + parallaxX;
    const targetCamY = THREE.MathUtils.lerp(2.25, 1.65, p) + parallaxY * 0.55;
    const targetCamZ = THREE.MathUtils.lerp(17.5, 2.2, p);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 6, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 6, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 6, dt);
    camera.lookAt(parallaxX * 0.25, THREE.MathUtils.lerp(1.55, 2.05, p), -3.2);

    // 2. Parting Velvet Curtains on Entry
    curtainProgressRef.current = Math.min(1, curtainProgressRef.current + dt * 0.58);
    const curtainEase = 1 - Math.pow(1 - curtainProgressRef.current, 3);
    const curtainOffset = reducedMotion ? 4.35 : 1.7 + curtainEase * 2.65;
    if (leftCurtainRef.current) leftCurtainRef.current.position.x = -curtainOffset;
    if (rightCurtainRef.current) rightCurtainRef.current.position.x = curtainOffset;

    // 3. Rotating Disco Ball + Festive Disco Easter Egg Mode
    if (discoBallRef.current && !reducedMotion) {
      discoBallRef.current.rotation.y += dt * 0.55;
    }

    const discoActive = performance.now() < discoBoostUntilRef.current;
    if (spotLeftRef.current && spotRightRef.current && !reducedMotion) {
      const sweepSpeed = discoActive ? 1.85 : 0.55;
      spotLeftRef.current.rotation.z = -0.32 + Math.sin(t * sweepSpeed) * 0.28;
      spotRightRef.current.rotation.z = 0.32 - Math.sin(t * sweepSpeed + 1.2) * 0.28;
    }
    if (spotLeftMatRef.current && spotRightMatRef.current) {
      if (discoActive) {
        const hue = (t * 0.35) % 1;
        spotLeftMatRef.current.color.setHSL(hue, 0.72, 0.62);
        spotRightMatRef.current.color.setHSL((hue + 0.16) % 1, 0.72, 0.62);
        spotLeftMatRef.current.opacity = 0.26;
        spotRightMatRef.current.opacity = 0.26;
      } else {
        spotLeftMatRef.current.color.set('#d4af37');
        spotRightMatRef.current.color.set('#8b5cf6');
        spotLeftMatRef.current.opacity = 0.14;
        spotRightMatRef.current.opacity = 0.16;
      }
    }

    // 4. Aurora Wave
    auroraMaterial.uniforms.uTime.value = reducedMotion ? 0 : t;

    // 5. Floating Golden Dust
    if (dustRef.current && !reducedMotion) {
      const posAttr = dustData.geo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustData.count; i++) {
        let y = posAttr.getY(i) + dustData.speeds[i] * dt * 0.35;
        if (y > 6.8) y = 0.3;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    // 6. Instanced Balloons
    if (balloonsRef.current) {
      balloonItems.forEach((b, i) => {
        const floatY = reducedMotion ? 0 : Math.sin(t * b.speed + b.phase) * 0.22;
        dummy.position.set(b.base.x, b.base.y + floatY, b.base.z);
        dummy.rotation.set(0, reducedMotion ? 0 : t * 0.2 + b.phase, Math.sin(t + b.phase) * 0.08);
        dummy.scale.set(0.32, 0.4, 0.32);
        dummy.updateMatrix();
        balloonsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      balloonsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 7. Instanced Floating Stars
    if (starsRef.current) {
      starItems.forEach((s, i) => {
        const floatY = reducedMotion ? 0 : Math.sin(t * s.speed + s.phase) * 0.18;
        dummy.position.set(s.base.x, s.base.y + floatY, s.base.z);
        dummy.rotation.set(t * 0.35 + s.phase, t * 0.5 + s.phase, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        starsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      starsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <color attach="background" args={['#12071f']} />
      <fog attach="fog" args={['#12071f', 7.5, 29]} />

      {/* Lighting */}
      <hemisphereLight args={['#8b5cf6', '#12071f', tierConfig.hdri ? 0.6 : 0.95]} />
      <directionalLight position={[4, 9, 6]} intensity={1.7} color="#e9ddff" />
      <pointLight position={[0, 3.6, -2.2]} intensity={16} color="#d4af37" distance={15} />
      <pointLight position={[-3.5, 3, 6]} intensity={9} color="#8b5cf6" distance={14} />
      <pointLight position={[3.5, 3, 6]} intensity={9} color="#8b5cf6" distance={14} />

      {tierConfig.hdri && (
        <Environment resolution={64}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#d4af37"
            position={[0, 6, -4]}
            scale={[8, 2, 1]}
            target={[0, 1, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#8b5cf6"
            position={[-6, 3, 4]}
            scale={[5, 2, 1]}
            target={[0, 1, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#e9ddff"
            position={[6, 3, 4]}
            scale={[5, 2, 1]}
            target={[0, 1, 0]}
          />
        </Environment>
      )}

      {/* Starry Night Sky & Soft Purple Aurora */}
      <points geometry={starfieldGeo}>
        <pointsMaterial
          map={textures.glow}
          color="#e9ddff"
          size={0.18}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <mesh ref={auroraRef} position={[0, 7.2, -9]} rotation={[0.22, 0, 0]} material={auroraMaterial}>
        <planeGeometry args={[28, 7.5, 24, 6]} />
      </mesh>

      {/* Dark Theater Floor (Reflective on High Tier) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]}>
        <planeGeometry args={[32, 34]} />
        {tierConfig.reflectiveFloor ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={1}
            mixStrength={20}
            roughness={0.35}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#12071f"
            metalness={0.5}
            mirror={0.38}
          />
        ) : (
          <meshStandardMaterial color="#140824" roughness={0.42} metalness={0.32} />
        )}
      </mesh>

      {/* Red-Carpet Style Royal Purple Carpet Path with Gold Trim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 7.5]}>
        <planeGeometry args={[3.4, 23]} />
        <meshStandardMaterial
          map={textures.carpet}
          bumpMap={textures.velvetBump}
          bumpScale={0.008}
          roughness={0.78}
          metalness={0.05}
        />
      </mesh>

      {/* Instanced Gold Stanchions & Velvet Ropes */}
      <instancedMesh ref={stanchionPostsRef} args={[undefined, undefined, stanchionCount]}>
        <cylinderGeometry args={[0.045, 0.065, 0.96, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
      </instancedMesh>
      <instancedMesh ref={stanchionOrbsRef} args={[undefined, undefined, stanchionCount]}>
        <sphereGeometry args={[0.085, 12, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
      </instancedMesh>
      {/* Draped purple velvet rope rails on left and right */}
      {[-2.15, 2.15].map((x) => (
        <mesh key={x} position={[x, 0.84, 8.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 16, 10]} />
          <meshStandardMaterial color="#8b5cf6" roughness={0.55} metalness={0.15} />
        </mesh>
      ))}

      {/* Grand Stage Platform & Gold Arch */}
      <group position={[0, 0, -3.2]}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[11, 0.5, 4.5]} />
          <meshStandardMaterial color="#230b42" roughness={0.45} metalness={0.25} />
        </mesh>
        {/* Gold Stage Arch */}
        <mesh position={[0, 2.9, -0.5]}>
          <torusGeometry args={[4.1, 0.14, 14, 48, Math.PI]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Stage Backglow Disc */}
        <mesh position={[0, 2.6, -1.6]}>
          <circleGeometry args={[3.7, 36]} />
          <meshBasicMaterial
            map={textures.glow}
            color="#8b5cf6"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Parting Velvet Theater Curtains */}
      <mesh ref={leftCurtainRef} position={[-1.7, 3.2, -1.9]}>
        <boxGeometry args={[3.8, 6.4, 0.28]} />
        <meshPhysicalMaterial
          color="#3a1670"
          roughness={0.62}
          sheen={0.9}
          sheenColor="#8b5cf6"
          bumpMap={textures.velvetBump}
          bumpScale={0.015}
        />
      </mesh>
      <mesh ref={rightCurtainRef} position={[1.7, 3.2, -1.9]}>
        <boxGeometry args={[3.8, 6.4, 0.28]} />
        <meshPhysicalMaterial
          color="#3a1670"
          roughness={0.62}
          sheen={0.9}
          sheenColor="#8b5cf6"
          bumpMap={textures.velvetBump}
          bumpScale={0.015}
        />
      </mesh>

      {/* Sweeping Stage Spotlight Cones */}
      <mesh ref={spotLeftRef} position={[-3.2, 4.4, -0.6]} rotation={[0.18, 0, -0.32]}>
        <coneGeometry args={[2.1, 8.8, 22, 1, true]} />
        <meshBasicMaterial
          ref={spotLeftMatRef}
          map={textures.ray}
          color="#d4af37"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={spotRightRef} position={[3.2, 4.4, -0.6]} rotation={[0.18, 0, 0.32]}>
        <coneGeometry args={[2.1, 8.8, 22, 1, true]} />
        <meshBasicMaterial
          ref={spotRightMatRef}
          map={textures.ray}
          color="#8b5cf6"
          transparent
          opacity={0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Interactive Rotating Disco Ball (Easter Egg on Tap) */}
      <group position={[0, 4.35, 1.3]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.8, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh
          ref={discoBallRef}
          onClick={(e) => {
            e.stopPropagation();
            discoBoostUntilRef.current = performance.now() + 5000;
            playSoftChime();
            onDiscoEasterEgg();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'default';
          }}
        >
          <sphereGeometry args={[0.52, 24, 18]} />
          <meshStandardMaterial
            map={textures.disco}
            metalness={0.88}
            roughness={0.14}
            emissive="#8b5cf6"
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>

      {/* Instanced Floating Balloons */}
      <instancedMesh ref={balloonsRef} args={[undefined, undefined, tierConfig.balloonsCount]}>
        <sphereGeometry args={[1, 18, 16]} />
        <meshPhysicalMaterial roughness={0.25} metalness={0.15} clearcoat={0.65} />
      </instancedMesh>

      {/* Instanced Floating Star Medallions */}
      <instancedMesh ref={starsRef} args={[undefined, undefined, tierConfig.starsCount]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#d4af37"
          metalness={0.9}
          roughness={0.2}
          emissive="#d4af37"
          emissiveIntensity={0.25}
        />
      </instancedMesh>

      {/* Floating Golden Dust */}
      <points ref={dustRef} geometry={dustData.geo}>
        <pointsMaterial
          map={textures.glow}
          color="#d4af37"
          size={0.16}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Tier-Adaptive Post-Processing */}
      {tierConfig.postProcessing === 'full' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.72} intensity={0.48} />
          <Vignette offset={0.28} darkness={0.58} />
          <Noise opacity={0.025} />
        </EffectComposer>
      )}
      {tierConfig.postProcessing === 'bloom' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.78} intensity={0.35} />
        </EffectComposer>
      )}
    </>
  );
}

export default function TheaterStage(props: TheaterStageProps) {
  const [tabHidden, setTabHidden] = useState(false);
  const discoBoostUntilRef = useRef(0);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const frameloop = tabHidden ? 'never' : props.reducedMotion ? 'demand' : 'always';

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-auto">
      <Canvas
        dpr={[1, props.tierConfig.maxDpr]}
        shadows={props.tierConfig.shadows}
        frameloop={frameloop}
        camera={{ position: [0, 2.25, 17.5], fov: 46, near: 0.1, far: 60 }}
        gl={{
          antialias: props.tierConfig.antialias,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          outputColorSpace: THREE.SRGBColorSpace,
          powerPreference: 'high-performance',
        }}
      >
        <AdaptiveDpr pixelated />
        <PerformanceMonitor
          ms={2000}
          bounds={(refreshrate) => [Math.min(40, refreshrate * 0.65), refreshrate]}
          onDecline={props.onDowngrade}
        />
        <TheaterScene {...props} discoBoostUntilRef={discoBoostUntilRef} />
      </Canvas>
    </div>
  );
}
