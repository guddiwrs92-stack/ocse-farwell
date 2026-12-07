import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  AdaptiveDpr,
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  PerformanceMonitor,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';
import type { TierConfig } from '../utils/quality';
import { playWhooshAndChime } from '../utils/audio';
import {
  getGlowTexture,
  getRayTexture,
  getShadowBlobTexture,
  getTagTexture,
  getVelvetBumpTexture,
} from '../utils/proceduralTextures';

interface GiftBoxStageProps {
  tierConfig: TierConfig;
  reducedMotion: boolean;
  onDowngrade: () => void;
  onOpened: () => void;
  onFirstFrame?: () => void;
}

const CONFETTI_COLORS = ['#d4af37', '#8b5cf6', '#e9ddff', '#3a1670'];

interface GiftSceneProps {
  tierConfig: TierConfig;
  reducedMotion: boolean;
  isOpening: boolean;
  onTriggerOpen: () => void;
  onOpenComplete: () => void;
  onFirstFrame?: () => void;
}

function createBowLoopGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 0.24, 0.08),
    new THREE.Vector3(0.48, 0.28, 0.04),
    new THREE.Vector3(0.5, 0.06, -0.02),
    new THREE.Vector3(0.2, 0.01, -0.04),
    new THREE.Vector3(0, 0, 0),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.052, 10, false);
}

function createRibbonTailGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.22, -0.04, 0.16),
    new THREE.Vector3(0.45, -0.14, 0.28),
    new THREE.Vector3(0.64, -0.22, 0.36),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.036, 8, false);
}

function GiftScene({
  tierConfig,
  reducedMotion,
  isOpening,
  onTriggerOpen,
  onOpenComplete,
  onFirstFrame,
}: GiftSceneProps) {
  const { camera } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const bowGroupRef = useRef<THREE.Group>(null);
  const tailLeftRef = useRef<THREE.Mesh>(null);
  const tailRightRef = useRef<THREE.Mesh>(null);
  const tagGroupRef = useRef<THREE.Group>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const raysGroupRef = useRef<THREE.Group>(null);
  const dustPointsRef = useRef<THREE.Points>(null);
  const confettiRef = useRef<THREE.InstancedMesh>(null);

  const openElapsedRef = useRef(0);
  const completedRef = useRef(false);
  const firstFrameFiredRef = useRef(false);
  const initialCamPos = useMemo(() => new THREE.Vector3(0, 1.35, 5.15), []);

  const textures = useMemo(() => {
    return {
      glow: getGlowTexture(),
      ray: getRayTexture(),
      tag: getTagTexture(),
      velvetBump: getVelvetBumpTexture(),
      shadowBlob: getShadowBlobTexture(),
    };
  }, []);

  const bowLoopGeo = useMemo(() => createBowLoopGeometry(), []);
  const tailGeo = useMemo(() => createRibbonTailGeometry(), []);

  useEffect(() => {
    return () => {
      bowLoopGeo.dispose();
      tailGeo.dispose();
    };
  }, [bowLoopGeo, tailGeo]);

  // Dust particles
  const dustData = useMemo(() => {
    const count = tierConfig.particleCount;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.1 + Math.random() * 4.5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = -0.8 + Math.random() * 4.8;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 0.5;
      speeds[i] = 0.2 + Math.random() * 0.45;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, positions, speeds, count };
  }, [tierConfig.particleCount]);

  useEffect(() => {
    return () => {
      dustData.geo.dispose();
    };
  }, [dustData]);

  // GPU-instanced confetti data
  const confettiData = useMemo(() => {
    const count = tierConfig.confettiCount;
    const velocities: THREE.Vector3[] = [];
    const rotSpeeds: THREE.Vector3[] = [];
    const positions: THREE.Vector3[] = [];
    const rotations: THREE.Euler[] = [];
    const scales: number[] = [];
    const colors: THREE.Color[] = [];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 3.8;
      velocities.push(
        new THREE.Vector3(
          Math.cos(angle) * speed * 0.72,
          3.4 + Math.random() * 4.2,
          Math.sin(angle) * speed * 0.72
        )
      );
      rotSpeeds.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10
        )
      );
      positions.push(new THREE.Vector3(0, 0.65, 0));
      rotations.push(new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3));
      scales.push(0.65 + Math.random() * 0.75);
      colors.push(new THREE.Color(CONFETTI_COLORS[i % CONFETTI_COLORS.length]));
    }
    return { count, velocities, rotSpeeds, positions, rotations, scales, colors };
  }, [tierConfig.confettiCount]);

  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!confettiRef.current) return;
    for (let i = 0; i < confettiData.count; i++) {
      confettiRef.current.setColorAt(i, confettiData.colors[i]);
      dummyObj.position.set(0, -10, 0);
      dummyObj.scale.setScalar(0.001);
      dummyObj.updateMatrix();
      confettiRef.current.setMatrixAt(i, dummyObj.matrix);
    }
    confettiRef.current.instanceMatrix.needsUpdate = true;
    if (confettiRef.current.instanceColor) {
      confettiRef.current.instanceColor.needsUpdate = true;
    }
  }, [confettiData, dummyObj]);

  useFrame((state, rawDelta) => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame?.();
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Gentle floating golden dust
    if (dustPointsRef.current && !reducedMotion) {
      const posAttr = dustData.geo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustData.count; i++) {
        let y = posAttr.getY(i) + dustData.speeds[i] * dt * 0.45;
        if (y > 4.2) y = -0.8;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      dustPointsRef.current.rotation.y = t * 0.03;
    }

    // Idle float & slow rotation
    if (rootGroupRef.current && !isOpening) {
      if (!reducedMotion) {
        rootGroupRef.current.position.y = Math.sin(t * 1.45) * 0.09 + 0.08;
        rootGroupRef.current.rotation.y += dt * 0.24;
      } else {
        rootGroupRef.current.position.y = 0.08;
      }
      if (tagGroupRef.current && !reducedMotion) {
        tagGroupRef.current.rotation.z = Math.sin(t * 2.1) * 0.08 - 0.14;
      }
    }

    // Opening cinematic sequence
    if (isOpening) {
      openElapsedRef.current += dt;
      const e = openElapsedRef.current;

      // 1. Untie bow & tails (0 -> 0.55s)
      const untie = Math.min(1, e / 0.55);
      const untieEase = 1 - Math.pow(1 - untie, 3);
      if (bowGroupRef.current) {
        bowGroupRef.current.scale.set(
          1 + untieEase * 0.45,
          Math.max(0.15, 1 - untieEase * 0.85),
          1 + untieEase * 0.45
        );
        bowGroupRef.current.rotation.y = untieEase * Math.PI * 0.65;
      }
      if (tailLeftRef.current) {
        tailLeftRef.current.rotation.z = untieEase * 0.85;
        tailLeftRef.current.position.y = untieEase * 0.14;
      }
      if (tailRightRef.current) {
        tailRightRef.current.rotation.z = -untieEase * 0.85;
        tailRightRef.current.position.y = untieEase * 0.14;
      }

      // 2. Lid flips back with slight spring bounce (0.28s -> 1.15s)
      if (lidGroupRef.current) {
        const lidT = Math.max(0, Math.min(1, (e - 0.28) / 0.8));
        // Subtle overshoot spring curve
        const bounce =
          lidT < 1
            ? 1 - Math.pow(1 - lidT, 3) + Math.sin(lidT * Math.PI * 2.5) * 0.07 * (1 - lidT)
            : 1;
        lidGroupRef.current.position.y = 0.65 + bounce * 1.12;
        lidGroupRef.current.position.z = -bounce * 1.05;
        lidGroupRef.current.rotation.x = -bounce * 1.88;
      }

      // 3. Inner golden light & volumetric rays burst out (0.35s+)
      const burst = Math.max(0, Math.min(1, (e - 0.35) / 0.65));
      if (innerLightRef.current) {
        innerLightRef.current.intensity = burst * 18;
      }
      if (raysGroupRef.current) {
        raysGroupRef.current.visible = burst > 0.01;
        raysGroupRef.current.scale.set(0.5 + burst * 1.15, 0.2 + burst * 1.65, 0.5 + burst * 1.15);
        raysGroupRef.current.rotation.y += dt * 0.45;
      }

      // 4. GPU Confetti burst (0.38s+)
      if (confettiRef.current && e > 0.38) {
        const cDt = dt;
        for (let i = 0; i < confettiData.count; i++) {
          const vel = confettiData.velocities[i];
          const pos = confettiData.positions[i];
          const rot = confettiData.rotations[i];
          const rSpd = confettiData.rotSpeeds[i];

          vel.y -= 5.2 * cDt;
          vel.multiplyScalar(1 - 0.45 * cDt);
          pos.addScaledVector(vel, cDt);

          rot.x += rSpd.x * cDt;
          rot.y += rSpd.y * cDt;
          rot.z += rSpd.z * cDt;

          dummyObj.position.copy(pos);
          dummyObj.rotation.copy(rot);
          dummyObj.scale.set(
            0.09 * confettiData.scales[i],
            0.055 * confettiData.scales[i],
            0.012
          );
          dummyObj.updateMatrix();
          confettiRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        confettiRef.current.instanceMatrix.needsUpdate = true;
      }

      // 5. Camera smooth dolly-in INTO the glowing box + subtle damped screen shake (0.85s -> 2.15s)
      if (e > 0.85) {
        const camT = Math.min(1, (e - 0.85) / 1.2);
        const smooth = camT * camT * (3 - 2 * camT);
        const shakeAmt = !reducedMotion && e < 1.35 ? (1 - camT) * 0.045 : 0;
        const shakeX = shakeAmt * Math.sin(e * 44);
        const shakeY = shakeAmt * Math.cos(e * 39);

        camera.position.set(
          THREE.MathUtils.lerp(initialCamPos.x, 0, smooth) + shakeX,
          THREE.MathUtils.lerp(initialCamPos.y, 0.72, smooth) + shakeY,
          THREE.MathUtils.lerp(initialCamPos.z, 0.45, smooth)
        );
        camera.lookAt(0, 0.45, 0);
      }

      if (e >= 2.05 && !completedRef.current) {
        completedRef.current = true;
        onOpenComplete();
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#12071f']} />
      <fog attach="fog" args={['#12071f', 5.5, 14]} />

      {/* 3-Point Luxury Stage Lighting */}
      <hemisphereLight args={['#8b5cf6', '#12071f', tierConfig.hdri ? 0.55 : 0.9]} />
      <spotLight
        position={[3.5, 5.8, 3.8]}
        angle={0.48}
        penumbra={0.75}
        intensity={48}
        color="#e9ddff"
        castShadow={tierConfig.shadows}
        shadow-mapSize={[512, 512]}
      />
      {/* Warm gold rim light */}
      <directionalLight position={[-3.4, 3.8, -3.5]} intensity={2.4} color="#d4af37" />
      {/* Purple fill light */}
      <pointLight position={[3.2, 1.4, -2.2]} intensity={8} color="#8b5cf6" distance={9} />

      {/* Lightweight procedural HDRI on medium/high (0 network delay) */}
      {tierConfig.hdri && (
        <Environment resolution={64}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#d4af37"
            position={[0, 4, -3]}
            scale={[6, 1.5, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#e9ddff"
            position={[-4, 2.5, 3]}
            scale={[4, 2, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#8b5cf6"
            position={[4, 2, 2]}
            scale={[4, 2, 1]}
            target={[0, 0, 0]}
          />
        </Environment>
      )}

      {/* Volumetric Spotlight Cones */}
      <group position={[0, 2.9, 0]}>
        <mesh position={[-1.4, 0, -0.4]} rotation={[0.12, 0, -0.26]}>
          <coneGeometry args={[1.9, 6.2, 24, 1, true]} />
          <meshBasicMaterial
            map={textures.ray}
            color="#d4af37"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[1.4, 0, -0.4]} rotation={[0.12, 0, 0.26]}>
          <coneGeometry args={[1.9, 6.2, 24, 1, true]} />
          <meshBasicMaterial
            map={textures.ray}
            color="#8b5cf6"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Dark Reflective Stage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.92, 0]} receiveShadow={tierConfig.shadows}>
        <circleGeometry args={[11, 48]} />
        {tierConfig.reflectiveFloor ? (
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={512}
            mixBlur={1}
            mixStrength={22}
            roughness={0.32}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#150826"
            metalness={0.55}
            mirror={0.45}
          />
        ) : (
          <meshStandardMaterial color="#160928" roughness={0.35} metalness={0.4} />
        )}
      </mesh>

      {/* Contact / Baked Floor Shadow */}
      {tierConfig.tier !== 'low' ? (
        <ContactShadows
          position={[0, -0.91, 0]}
          opacity={0.68}
          scale={6.5}
          blur={2.2}
          far={3}
          resolution={256}
          color="#07020e"
        />
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.905, 0]}>
          <planeGeometry args={[3.2, 3.2]} />
          <meshBasicMaterial map={textures.shadowBlob} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Floating Golden Dust Particles */}
      <points ref={dustPointsRef} geometry={dustData.geo}>
        <pointsMaterial
          map={textures.glow}
          color="#d4af37"
          size={0.14}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 3D Realistic Gift Box */}
      <group
        ref={rootGroupRef}
        position={[0, 0.08, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onTriggerOpen();
        }}
        onPointerOver={() => {
          document.body.style.cursor = isOpening ? 'default' : 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        {/* Box Base */}
        <RoundedBox
          args={[1.56, 1.24, 1.56]}
          radius={0.07}
          smoothness={4}
          position={[0, 0, 0]}
          castShadow={tierConfig.shadows}
          receiveShadow={tierConfig.shadows}
        >
          <meshPhysicalMaterial
            color="#3a1670"
            roughness={0.42}
            metalness={0.08}
            sheen={0.9}
            sheenRoughness={0.4}
            sheenColor="#8b5cf6"
            bumpMap={textures.velvetBump}
            bumpScale={0.008}
          />
        </RoundedBox>

        {/* Interior Warm Gold Glow Core */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.42, 0.65, 1.42]} />
          <meshStandardMaterial color="#1d0938" emissive="#d4af37" emissiveIntensity={isOpening ? 1.8 : 0.15} />
        </mesh>

        {/* Base Cross Ribbons (Metallic Gold) */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.24, 1.26, 1.59]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.59, 1.26, 0.24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Hanging Gift Tag: "You're Invited" */}
        <group ref={tagGroupRef} position={[0.78, 0.44, 0.42]} rotation={[0.05, 0.35, -0.14]}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.22, 8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.1, 0]} castShadow={tierConfig.shadows}>
            <boxGeometry args={[0.56, 0.28, 0.025]} />
            <meshStandardMaterial map={textures.tag} roughness={0.45} metalness={0.05} />
          </mesh>
        </group>

        {/* Inner Burst Light & Volumetric Light Rays */}
        <pointLight ref={innerLightRef} position={[0, 0.55, 0]} color="#d4af37" intensity={0} distance={10} />
        <group ref={raysGroupRef} position={[0, 0.55, 0]} visible={false}>
          {[0, 1, 2, 3].map((idx) => (
            <mesh key={idx} position={[0, 1.2, 0]} rotation={[0, (idx * Math.PI) / 4, 0]}>
              <coneGeometry args={[1.25, 2.8, 20, 1, true]} />
              <meshBasicMaterial
                map={textures.ray}
                color={idx % 2 === 0 ? '#d4af37' : '#e9ddff'}
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>

        {/* Box Lid + Gold Ribbon + Sculpted Bow */}
        <group ref={lidGroupRef} position={[0, 0.65, 0]}>
          <RoundedBox
            args={[1.68, 0.3, 1.68]}
            radius={0.06}
            smoothness={4}
            castShadow={tierConfig.shadows}
            receiveShadow={tierConfig.shadows}
          >
            <meshPhysicalMaterial
              color="#431a82"
              roughness={0.38}
              metalness={0.1}
              sheen={0.95}
              sheenRoughness={0.35}
              sheenColor="#c9a7ff"
              bumpMap={textures.velvetBump}
              bumpScale={0.008}
            />
          </RoundedBox>

          {/* Lid Gold Cross Ribbons */}
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.25, 0.31, 1.71]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[1.71, 0.31, 0.25]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Sculpted 4-Loop Gold Bow */}
          <group ref={bowGroupRef} position={[0, 0.18, 0]}>
            <mesh>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
            </mesh>
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rotY, idx) => (
              <mesh key={idx} geometry={bowLoopGeo} rotation={[0, rotY + Math.PI / 4, 0]}>
                <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* Ribbon Tails */}
          <mesh ref={tailLeftRef} geometry={tailGeo} position={[0, 0.16, 0]} rotation={[0, 0.5, 0]}>
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh ref={tailRightRef} geometry={tailGeo} position={[0, 0.16, 0]} rotation={[0, 2.6, 0]}>
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      </group>

      {/* GPU Instanced Confetti */}
      <instancedMesh
        ref={confettiRef}
        args={[undefined, undefined, confettiData.count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.35} metalness={0.45} />
      </instancedMesh>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        enableRotate={!isOpening}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.05}
      />
    </>
  );
}

export default function GiftBoxStage({
  tierConfig,
  reducedMotion,
  onDowngrade,
  onOpened,
  onFirstFrame,
}: GiftBoxStageProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const handleTriggerOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    playWhooshAndChime();
  };

  const handleOpenComplete = () => {
    setFadingOut(true);
    window.setTimeout(() => {
      onOpened();
    }, 520);
  };

  const frameloop = tabHidden ? 'never' : reducedMotion && !isOpening ? 'demand' : 'always';

  return (
    <section
      aria-label="3D Invitation Gift Box"
      className={`fixed inset-0 z-30 transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <Canvas
        dpr={[1, tierConfig.maxDpr]}
        shadows={tierConfig.shadows}
        frameloop={frameloop}
        camera={{ position: [0, 1.35, 5.15], fov: 44, near: 0.1, far: 45 }}
        gl={{
          antialias: tierConfig.antialias,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
          powerPreference: 'high-performance',
        }}
      >
        <AdaptiveDpr pixelated />
        <PerformanceMonitor
          ms={2000}
          bounds={(refreshrate) => [Math.min(40, refreshrate * 0.65), refreshrate]}
          onDecline={onDowngrade}
        />
        <GiftScene
          tierConfig={tierConfig}
          reducedMotion={reducedMotion}
          isOpening={isOpening}
          onTriggerOpen={handleTriggerOpen}
          onOpenComplete={handleOpenComplete}
          onFirstFrame={onFirstFrame}
        />
      </Canvas>

      {/* Bottom Luxury Interactive Prompt */}
      <div
        className={`fixed inset-x-0 bottom-8 sm:bottom-11 z-40 flex flex-col items-center gap-3 px-4 transition-all duration-500 ${
          isOpening ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={handleTriggerOpen}
          className="px-7 py-3.5 rounded-full border border-[#d4af37]/60 bg-[#12071f]/80 text-[#e9ddff] font-medium text-sm sm:text-base tracking-wide shadow-2xl backdrop-blur-md hover:border-[#d4af37] hover:bg-[#3a1670]/75 transition-all cursor-pointer"
          style={{
            boxShadow: '0 0 28px rgba(139, 92, 246, 0.32), inset 0 0 12px rgba(212, 175, 55, 0.16)',
          }}
        >
          Tap to open your invitation 🎁
        </button>
        <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#e9ddff]/55 select-none">
          Drag to inspect · Tap box to unwrap
        </p>
      </div>
    </section>
  );
}
