import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sparkles, Float, RoundedBox } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { END_REWARD_SET, FINAL_BLESSING, type RewardDefinition } from '../shared/constants';
import { getRewardImage } from '../shared/rewardAssets';
import { useAudio } from '../audio/AudioProvider';

type CakeState = 'UNLIT' | 'LIT' | 'WISHING' | 'FIRST_BLOW' | 'SECOND_TRY' | 'BLOWING' | 'FINISHED';

interface BirthdayCakeSceneProps {
  onRestart: () => void;
  rewards: RewardDefinition[];
}

function MiniHeart({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[-0.06, 0.03, 0]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color="#ffd5e5" emissive="#ffd7ea" emissiveIntensity={0.55} roughness={0.18} />
      </mesh>
      <mesh position={[0.06, 0.03, 0]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color="#ffd5e5" emissive="#ffd7ea" emissiveIntensity={0.55} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.11, 0.11, 0.06]} />
        <meshStandardMaterial color="#ffbfd9" emissive="#ffd9eb" emissiveIntensity={0.48} roughness={0.2} />
      </mesh>
    </group>
  );
}

function StarSpark({ scale = 1 }: { scale?: number }) {
  const shape = new THREE.Shape();
  const outer = 0.18;
  const inner = 0.075;
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  return (
    <group scale={scale}>
      <mesh castShadow>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial color="#b8861f" emissive="#7a5200" emissiveIntensity={16.8} roughness={0.03} metalness={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial color="#c9972f" transparent opacity={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function FlameCore({ mode }: { mode: 'off' | 'steady' | 'wish' | 'wobble' | 'fade' }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const particleGroup = useRef<THREE.Group>(null);
  const heartRingRef = useRef<THREE.Group>(null);
  const starRingRef = useRef<THREE.Group>(null);

  const active = mode !== 'off';
  const wishing = mode === 'wish';
  const wobble = mode === 'wobble';
  const dynamicFlame = wishing || wobble;
  const fading = mode === 'fade';

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const flicker = 1 + Math.sin(t * 13.5) * 0.12 + Math.sin(t * 7.2) * 0.08;
    const sway = wobble ? Math.sin(t * 18) * 0.34 : wishing ? Math.sin(t * 11.5) * 0.16 : Math.sin(t * 5.6) * 0.08;
    const stretch = wobble ? 1.28 + Math.sin(t * 11.5) * 0.14 : wishing ? 1.12 + Math.sin(t * 8.6) * 0.1 : 1.02 + Math.sin(t * 8) * 0.08;

    if (outerRef.current) {
      outerRef.current.visible = active;
      outerRef.current.scale.set((fading ? 0.42 : 0.82) * flicker, (fading ? 0.54 : stretch), 0.82);
      outerRef.current.rotation.z = sway;
      outerRef.current.position.set(dynamicFlame ? Math.sin(t * (wobble ? 16.5 : 8.4)) * (wobble ? 0.12 : 0.06) : Math.sin(t * 4.2) * 0.02, 0.92, 0);
    }
    if (innerRef.current) {
      outerRef.current?.updateMatrixWorld();
      innerRef.current.visible = active;
      innerRef.current.scale.set((fading ? 0.38 : wobble ? 0.82 : wishing ? 0.86 : 0.92) * (0.95 + Math.sin(t * 16) * 0.05), (fading ? 0.52 : wobble ? 1.06 : wishing ? 1 : 0.94), 0.82);
      innerRef.current.rotation.z = -sway * 0.9;
      innerRef.current.position.set(dynamicFlame ? Math.sin(t * (wobble ? 14.8 : 8.2)) * (wobble ? 0.08 : 0.04) : Math.sin(t * 4.8) * 0.02, 1.02, 0.03);
    }
    if (haloRef.current) {
      haloRef.current.visible = active;
      const m = haloRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = fading ? 0.05 : dynamicFlame ? 0.2 : 0.1;
      haloRef.current.scale.setScalar((dynamicFlame ? 1.68 : 1.45) + Math.sin(t * 4.6) * 0.12);
      haloRef.current.position.set(dynamicFlame ? Math.sin(t * 10.6) * 0.04 : 0, 0.74, 0);
    }
    if (glowRef.current) {
      glowRef.current.visible = active;
      const m = glowRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = fading ? 0.12 : dynamicFlame ? 0.28 : 0.22;
      glowRef.current.scale.set(0.9 + Math.sin(t * 3.5) * 0.06, dynamicFlame ? 2.1 : 1.86, 0.9);
      glowRef.current.position.set(dynamicFlame ? Math.sin(t * 12) * 0.05 : 0, 0.96, 0);
    }
    if (lightRef.current) {
      lightRef.current.visible = active;
      lightRef.current.intensity = fading ? 1.15 : dynamicFlame ? 4.55 : 3.4 + Math.sin(t * 13.2) * 0.42;
      lightRef.current.distance = dynamicFlame ? 12.4 : 11.4;
      lightRef.current.position.set(dynamicFlame ? Math.sin(t * 14.4) * 0.08 : 0, 1.0, 0);
    }
    if (particleGroup.current) {
      particleGroup.current.visible = active;
      particleGroup.current.children.forEach((child, index) => {
        const orbit = 0.08 + (index % 4) * 0.04;
        child.position.x = Math.cos(t * (1.8 + index * 0.14) + index) * orbit + (dynamicFlame ? Math.sin(t * 12 + index) * 0.03 : 0);
        child.position.y = 0.5 + (index % 6) * 0.1 + Math.sin(t * (2.6 + index * 0.12)) * 0.04;
        child.position.z = Math.sin(t * (1.8 + index * 0.12) + index) * 0.05;
        child.scale.setScalar((dynamicFlame ? 1.62 : 1.08) * (0.76 + ((index % 5) * 0.1)));
      });
    }
    if (heartRingRef.current) {
      heartRingRef.current.visible = active;
      heartRingRef.current.children.forEach((child, index) => {
        const angle = t * (1.2 + index * 0.08) + (index / 6) * Math.PI * 2;
        const radius = dynamicFlame ? 0.58 : 0.38;
        child.position.x = Math.cos(angle) * radius;
        child.position.y = 0.9 + Math.sin(t * 2.2 + index) * 0.06 + (index % 2) * 0.03;
        child.position.z = Math.sin(angle) * 0.14;
        child.rotation.z = -angle + Math.PI / 2;
        child.scale.setScalar((dynamicFlame ? 1.24 : 0.96) + Math.sin(t * 2 + index) * 0.08);
      });
    }
    if (starRingRef.current) {
      starRingRef.current.visible = wishing || wobble;
      starRingRef.current.children.forEach((child, index) => {
        const angle = t * (wobble ? 2.35 : 1.72) + (index / 5) * Math.PI * 2;
        const radius = wobble ? 0.94 : 0.58;
        child.position.x = Math.cos(angle) * radius;
        child.position.y = 1.28 + Math.sin(t * 3 + index) * 0.11;
        child.position.z = Math.sin(angle) * 0.22;
        child.rotation.z = -angle + Math.PI / 2;
        child.scale.setScalar((wobble ? 1.34 : 1.08) + Math.sin(t * 3.2 + index) * 0.1);
      });
    }
  });

  return (
    <group position={[0, 3.04, 0]}>
      <pointLight ref={lightRef} position={[0, 1.0, 0]} distance={15.2} color="#b8871d" />
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.038, 0.34, 10]} />
        <meshStandardMaterial color="#6f5a49" roughness={0.85} />
      </mesh>
      <mesh ref={haloRef} position={[0, 0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.98, 32]} />
        <meshBasicMaterial color="#d8b45a" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.96, 0]}>
        <sphereGeometry args={[1.08, 24, 24]} />
        <meshBasicMaterial color="#ddb85b" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <group ref={particleGroup}>
        {Array.from({ length: 36 }).map((_, index) => (
          <mesh key={index}>
            <sphereGeometry args={[0.03 + (index % 2) * 0.008, 10, 10]} />
            <meshBasicMaterial color={index % 2 === 0 ? '#efd77b' : '#e9cf66'} transparent opacity={1} />
          </mesh>
        ))}
      </group>
      <group ref={heartRingRef}>
        {Array.from({ length: 6 }).map((_, index) => (
          <group key={index}>
            <MiniHeart scale={0.42} />
          </group>
        ))}
      </group>
      <group ref={starRingRef}>
        {Array.from({ length: 8 }).map((_, index) => (
          <group key={index}>
            <StarSpark scale={1.06} />
          </group>
        ))}
      </group>
      <mesh ref={outerRef} castShadow>
        <coneGeometry args={[0.28, 2.45, 28]} />
        <meshStandardMaterial color="#ffb86f" emissive="#ffc57e" emissiveIntensity={2.1} roughness={0.14} transparent opacity={0.98} />
      </mesh>
      <mesh ref={innerRef} position={[0, 1.02, 0.03]} castShadow>
        <coneGeometry args={[0.14, 1.45, 22]} />
        <meshStandardMaterial color="#fff7da" emissive="#fff2bf" emissiveIntensity={2.2} roughness={0.1} transparent opacity={0.98} />
      </mesh>
    </group>
  );
}

function SmokeTrail({ active }: { active: boolean }) {
  const particles = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!particles.current) return;
    const t = state.clock.elapsedTime;
    particles.current.children.forEach((child, index) => {
      child.visible = active;
      child.position.x = Math.sin(t * 0.8 + index) * 0.06 * (index + 1);
      child.position.y = 3.05 + index * 0.22 + Math.sin(t * 1.1 + index) * 0.04;
      child.position.z = Math.cos(t * 0.7 + index) * 0.04;
      child.scale.setScalar(0.55 + index * 0.16 + Math.sin(t * 0.6 + index) * 0.04);
    });
  });

  return (
    <group ref={particles}>
      {Array.from({ length: 8 }).map((_, index) => (
        <mesh key={index} position={[0, 3.1 + index * 0.16, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#d5d0d8" transparent opacity={0.28 - index * 0.04} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Fireworks({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = ['#ff8fb8', '#ffd66b', '#7fd9ff', '#c7a6ff', '#9ff4c2'];

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.visible = active;
    groupRef.current.children.forEach((burst, burstIndex) => {
      burst.children.forEach((particle, particleIndex) => {
        const angle = (particleIndex / 18) * Math.PI * 2;
        const radius = 0.45 + ((t + burstIndex * 0.7) % 1.8) * 1.1;
        particle.position.x = Math.cos(angle) * radius * (burstIndex % 2 === 0 ? 1 : 0.85);
        particle.position.y = Math.sin(angle) * radius * 0.72;
        particle.position.z = Math.sin(angle * 1.7) * radius * 0.3;
        particle.scale.setScalar(0.08 + Math.sin(t * 2 + particleIndex) * 0.01);
      });
      burst.position.set(-2.6 + burstIndex * 2.6, 4 + Math.sin(t * 0.8 + burstIndex) * 0.2, -1.2 + (burstIndex % 2) * 1.2);
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 3 }).map((_, burstIndex) => (
        <group key={burstIndex}>
          {Array.from({ length: 18 }).map((_, particleIndex) => (
            <mesh key={particleIndex}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshBasicMaterial color={colors[(particleIndex + burstIndex) % colors.length]} transparent opacity={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function HangingGarland({ radius, y, count, color, charmColor }: { radius: number; y: number; count: number; color: string; charmColor: string }) {
  return (
    <group>
      {Array.from({ length: count }).map((_, index) => {
        const angle = (index / count) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <group key={index} position={[x, y, z]} rotation={[0, -angle, 0]}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.18, 8]} />
              <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.05, 0]} castShadow>
              <sphereGeometry args={[0.045, 14, 14]} />
              <meshStandardMaterial color={charmColor} roughness={0.25} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PearlRing({ radius, y, count, color }: { radius: number; y: number; count: number; color: string }) {
  return (
    <group>
      {Array.from({ length: count }).map((_, index) => {
        const angle = (index / count) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]} castShadow>
            <sphereGeometry args={[0.08, 18, 18]} />
            <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

function HeartCookie({ angle, radius, y }: { angle: number; radius: number; y: number }) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return (
    <group position={[x, y, z]} rotation={[Math.PI / 2, angle, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#f6acc1" roughness={0.42} />
      </mesh>
      <mesh position={[-0.1, 0.02, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#f6acc1" roughness={0.42} />
      </mesh>
      <mesh position={[0.1, 0.02, 0]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#f6acc1" roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.14, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.16, 0.16, 0.09]} />
        <meshStandardMaterial color="#f6acc1" roughness={0.42} />
      </mesh>
    </group>
  );
}


function FlowerRosette({ angle, radius, y, petalColor, centerColor }: { angle: number; radius: number; y: number; petalColor: string; centerColor: string }) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return (
    <group position={[x, y, z]} rotation={[Math.PI / 2, angle, 0]}>
      {Array.from({ length: 5 }).map((_, index) => {
        const petalAngle = (index / 5) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(petalAngle) * 0.14, Math.sin(petalAngle) * 0.14, 0]} castShadow>
            <sphereGeometry args={[0.095, 16, 16]} />
            <meshStandardMaterial color={petalColor} roughness={0.3} />
          </mesh>
        );
      })}
      <mesh castShadow>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color={centerColor} roughness={0.18} />
      </mesh>
    </group>
  );
}

function RibbonSwirl({ radius, y, color }: { radius: number; y: number; color: string }) {
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.035, 12, 80]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.02} />
    </mesh>
  );
}

function Macaron({ angle, radius, y, color }: { angle: number; radius: number; y: number; color: string }) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return (
    <group position={[x, y, z]} rotation={[0.12, angle, 0.05]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.07, 24]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.03, 24]} />
        <meshStandardMaterial color="#fff6f9" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.07, 24]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
    </group>
  );
}

function PetalDust() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, index) => {
      child.position.x = Math.sin(t * 0.5 + index * 0.8) * (2.8 + index * 0.06);
      child.position.z = Math.cos(t * 0.55 + index * 0.9) * (2.6 + index * 0.04);
      child.position.y = 2 + Math.sin(t * 1.1 + index) * 0.2 + index * 0.02;
      child.rotation.y += 0.01;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 18 }).map((_, index) => (
        <mesh key={index} position={[0, 0, 0]} castShadow>
          <sphereGeometry args={[0.03 + (index % 3) * 0.01, 8, 8]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#ffd9ea' : '#fff3c7'} roughness={0.32} emissive={index % 2 === 0 ? '#ffdbe7' : '#fff2bf'} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function CakeModel({ state }: { state: CakeState }) {
  const flameMode = state === 'UNLIT' || state === 'FINISHED' ? 'off' : state === 'WISHING' ? 'wish' : state === 'FIRST_BLOW' ? 'wobble' : state === 'BLOWING' ? 'fade' : 'steady';

  return (
    <group position={[0, -1.18, 0]}>
      <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3, 3.24, 0.42, 70]} />
        <meshStandardMaterial color="#fde5ee" roughness={0.7} />
      </mesh>

      <mesh position={[0, 0.45, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.32, 2.46, 1.02, 70]} />
        <meshStandardMaterial color="#f2d7e3" roughness={0.56} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[2.4, 2.52, 0.11, 70]} />
        <meshStandardMaterial color="#fff9fb" roughness={0.22} />
      </mesh>
      <RibbonSwirl radius={2.36} y={0.85} color="#f7b2c7" />
      <RibbonSwirl radius={2.08} y={0.62} color="#f5d57c" />
      <HangingGarland radius={2.18} y={0.74} count={14} color="#f4c8d7" charmColor="#fff6dd" />
      <HangingGarland radius={2.05} y={0.56} count={12} color="#f9e2ea" charmColor="#f6b7d0" />

      <mesh position={[0, 1.42, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.74, 1.84, 0.76, 64]} />
        <meshStandardMaterial color="#fffefd" roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.83, 0]} castShadow>
        <cylinderGeometry args={[1.8, 1.9, 0.1, 64]} />
        <meshStandardMaterial color="#f5d8e6" roughness={0.22} />
      </mesh>
      <RibbonSwirl radius={1.78} y={1.72} color="#f0c56f" />
      <RibbonSwirl radius={1.5} y={1.5} color="#f6c4d8" />
      <HangingGarland radius={1.63} y={1.6} count={12} color="#efd7a0" charmColor="#f8bfd3" />
      <HangingGarland radius={1.42} y={1.44} count={10} color="#f7d8c4" charmColor="#fff2c3" />

      <mesh position={[0, 2.15, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.18, 1.28, 0.46, 52]} />
        <meshStandardMaterial color="#fff8fb" roughness={0.36} />
      </mesh>
      <mesh position={[0, 2.42, 0]} castShadow>
        <cylinderGeometry args={[1.22, 1.31, 0.08, 52]} />
        <meshStandardMaterial color="#f4d9e6" roughness={0.18} />
      </mesh>

      <PearlRing radius={2.12} y={1.02} count={18} color="#f0c96e" />
      <FlowerRosette angle={0.2} radius={2.0} y={1.11} petalColor="#f6c5d9" centerColor="#fff1bf" />
      <FlowerRosette angle={1.7} radius={2.0} y={1.09} petalColor="#ffdbe8" centerColor="#fff2c8" />
      <FlowerRosette angle={3.4} radius={2.04} y={1.08} petalColor="#f2bfd3" centerColor="#fff6d8" />
      <FlowerRosette angle={5.1} radius={2.02} y={1.1} petalColor="#ffd5e5" centerColor="#fff4c9" />
      <PearlRing radius={1.56} y={1.84} count={14} color="#f2b8cb" />
      <PearlRing radius={1.06} y={2.46} count={10} color="#f4aac2" />
      <HangingGarland radius={1.02} y={2.33} count={8} color="#f6d8e5" charmColor="#f0cc73" />
      {Array.from({ length: 9 }).map((_, index) => (
        <FlowerRosette key={`base-flower-${index}`} angle={(index / 7) * Math.PI * 2 + 0.14} radius={2.22} y={1.06} petalColor={index % 2 === 0 ? '#ffdce9' : '#fff2bf'} centerColor={index % 2 === 0 ? '#f2bf74' : '#f6adc8'} />
      ))}
      {Array.from({ length: 8 }).map((_, index) => (
        <FlowerRosette key={`mid-flower-${index}`} angle={(index / 8) * Math.PI * 2 + 0.35} radius={1.68} y={1.9} petalColor={index % 2 === 0 ? '#f8c7da' : '#fff1cf'} centerColor={index % 2 === 0 ? '#f1c86c' : '#f6aac2'} />
      ))}
      {Array.from({ length: 7 }).map((_, index) => (
        <FlowerRosette key={`top-flower-${index}`} angle={(index / 7) * Math.PI * 2 + 0.2} radius={1.1} y={2.5} petalColor={index % 2 === 0 ? '#ffdce8' : '#ffeab4'} centerColor={index % 2 === 0 ? '#edbf74' : '#f59ec2'} />
      ))}

      {Array.from({ length: 6 }).map((_, index) => (
        <HeartCookie key={index} angle={(index / 6) * Math.PI * 2} radius={0.92} y={2.56} />
      ))}
      {Array.from({ length: 8 }).map((_, index) => (
        <Macaron key={index} angle={(index / 5) * Math.PI * 2 + 0.4} radius={2.02} y={1.15} color={index % 2 === 0 ? '#f6c2d4' : '#f2d97d'} />
      ))}

      <group position={[0, 2.48, 0]}>
        <RoundedBox args={[0.08, 0.9, 0.08]} radius={0.02} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#d7b58e" roughness={0.46} />
        </RoundedBox>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 10]} />
          <meshStandardMaterial color="#4a4044" />
        </mesh>
      </group>

      <FlameCore mode={flameMode} />
      <SmokeTrail active={state === 'BLOWING' || state === 'FINISHED'} />
      <PetalDust />
    </group>
  );
}

function RewardShelf({ rewards }: { rewards: RewardDefinition[] }) {
  const orderedIds = END_REWARD_SET.map((reward) => reward.id);
  const merged = [...END_REWARD_SET, ...rewards].filter((reward) => reward.kind !== 'boost');
  const visibleRewards = merged.filter((reward, index, list) => list.findIndex((item) => item.id === reward.id) === index).sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id));
  const [selected, setSelected] = useState<RewardDefinition | null>(visibleRewards[0] ?? null);

  if (visibleRewards.length === 0) return null;

  return (
    <div className="cake-reward-shelf">
      <strong>今晚收下的小惊喜</strong>
      <div className="cake-reward-tabs">
        {visibleRewards.map((reward) => {
          const rewardImage = getRewardImage(reward.id);
          return (
            <button
              key={reward.id}
              type="button"
              className={`cake-reward-tab ${selected?.id === reward.id ? 'active' : ''}`}
              onClick={() => setSelected(reward)}
            >
              {rewardImage ? (
                <span className="cake-reward-photo"><img src={rewardImage} alt={reward.title} /></span>
              ) : (
                <span>{reward.icon}</span>
              )}
              <small>{reward.shortLabel}</small>
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="cake-reward-detail" style={{ background: selected.accent }}>
          <h4>{selected.title}</h4>
          <p>{selected.frontNote}</p>
          {getRewardImage(selected.id) ? (
            <div className="cake-reward-hero-image"><img src={getRewardImage(selected.id) ?? ''} alt={selected.title} /></div>
          ) : null}
          {selected.longText ? <div className="cake-reward-longtext">{selected.longText}</div> : <small>{selected.description}</small>}
        </div>
      )}
    </div>
  );
}

function FireworksOverlay({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="cake-fireworks-overlay" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, index) => (
        <span key={index} className={`cake-firework cake-firework-${(index % 6) + 1}`} style={{ left: `${8 + (index * 11) % 84}%`, top: `${8 + (index * 9) % 48}%`, animationDelay: `${(index % 6) * 0.22}s` }} />
      ))}
    </div>
  );
}

function BirthdayCakeScene({ onRestart, rewards }: BirthdayCakeSceneProps) {
  const [state, setState] = useState<CakeState>('UNLIT');
  const { playSfx, unlock } = useAudio();

  useEffect(() => {
    if (state === 'FINISHED') {
      playSfx('fireworks', { volume: 0.62 });
    }
  }, [playSfx, state]);

  const actionConfig = {
    UNLIT: {
      title: '先把蜡烛点亮吧。',
      button: '点这里，把蜡烛点亮',
      onClick: () => {
        void unlock();
        playSfx('candleLight', { volume: 0.44 });
        setState('LIT');
      },
      disabled: false,
    },
    LIT: {
      title: '蜡烛亮起来了，再悄悄许个愿。',
      button: '点这里，先许愿',
      onClick: () => {
        void unlock();
        setState('WISHING');
      },
      disabled: false,
    },
    WISHING: {
      title: '准备好了就试着吹一下吧～许完愿以后，亮亮的星星会围着烛光转起来。',
      button: '点这里，试着吹一下',
      onClick: () => {
        void unlock();
        playSfx('candleBlow', { volume: 0.48 });
        setState('FIRST_BLOW');
        window.setTimeout(() => setState('SECOND_TRY'), 1550);
      },
      disabled: false,
    },
    FIRST_BLOW: {
      title: '烛光已经轻轻晃起来了，旁边的星星也亮了，再试试吧～',
      button: '烛光晃了一下…',
      onClick: () => {},
      disabled: true,
    },
    SECOND_TRY: {
      title: '再吹一下，这次烛光会慢慢暗下来，周围会亮起更隆重的星光和烟花。',
      button: '点这里，再吹一次',
      onClick: () => {
        void unlock();
        playSfx('candleBlow', { volume: 0.44, playbackRate: 0.96 });
        window.setTimeout(() => playSfx('candleOut', { volume: 0.5 }), 240);
        setState('BLOWING');
        window.setTimeout(() => setState('FINISHED'), 1900);
      },
      disabled: false,
    },
    BLOWING: {
      title: '这次真的在慢慢熄下来了，等烟花亮起来吧。',
      button: '烛光正在熄灭…',
      onClick: () => {},
      disabled: true,
    },
    FINISHED: {
      title: '好了，今晚这一点光已经稳稳收下了。',
      button: '再看一遍这份小礼物',
      onClick: onRestart,
      disabled: false,
    },
  } as const;

  const currentAction = actionConfig[state];

  return (
    <section className="cake-layout cake-layout-mobile premium-cake-layout cake-layout-single">
      <div className="cake-copy glass-panel premium-cake-copy compact-cake-copy">
        <div className="hero-badge">最后一段</div>
        <h2>把蜡烛轻轻点亮，再许个愿，让这一页比刚才更亮、更隆重一点。</h2>
        <div className="cake-title-spark-row" aria-hidden="true"><span>✦</span><span>✧</span><span>♡</span><span>✦</span><span>✧</span></div>
        <p>{FINAL_BLESSING}</p>

        <div className="cake-action-guide glass-panel soft-panel">
          <strong>{currentAction.title}</strong>
          {state !== 'FINISHED' ? (
            <button className={currentAction.disabled ? 'secondary-button full-width' : 'primary-button full-width'} onClick={currentAction.onClick} disabled={currentAction.disabled}>
              {currentAction.button}
            </button>
          ) : null}
        </div>

        <p className="cake-rotate-tip">拖动蛋糕的时候，烛光会跟着轻轻晃，小花、小挂饰、烟雾和烟花也会慢慢转到你眼前。</p>
      </div>

      <div className="cake-scene-card glass-panel premium-cake-scene-card cake-scene-card-lifted">
        <Canvas camera={{ position: [0, 4.8, 12.8], fov: 24 }} dpr={[1, 1.8]} shadows>
          <color attach="background" args={['#fff8fb']} />
          <ambientLight intensity={1.38} />
          <directionalLight position={[6, 8, 5]} intensity={2.5} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
          <pointLight position={[-3, 3.6, 2]} intensity={0.9} color="#ffd5e6" />
          <pointLight position={[2.8, 2.8, -2.5]} intensity={0.6} color="#fff0c8" />
          <Sparkles count={82} scale={[9.6, 6.8, 9.6]} size={6.2} speed={0.74} color="#ffe070" />
          <Float speed={1.35} rotationIntensity={0.1} floatIntensity={0.1}>
            <group scale={0.64}>
              <CakeModel state={state} />
            </group>
          </Float>
          <Fireworks active={state === 'FINISHED'} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, 0]} receiveShadow>
            <circleGeometry args={[5.4, 72]} />
            <meshStandardMaterial color="#fff1f6" roughness={0.92} />
          </mesh>
          <ContactShadows position={[0, -1.34, 0]} opacity={0.11} scale={6.7} blur={2.5} far={4.2} />
          <OrbitControls enablePan={false} enableZoom={false} enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2.04} minPolarAngle={Math.PI / 3.18} />
        </Canvas>
        <FireworksOverlay active={state === 'FINISHED'} />
      </div>

      {state === 'FINISHED' && (
        <div className="cake-finished-panel glass-panel">
          <p>
            Carrie，生日快乐。<br />
            今晚这一点光、这一块蛋糕、还有一路上收下来的小礼物，<br />
            都想好好留给你。
          </p>
          <div className="hero-actions narrow">
            <button className="primary-button" onClick={onRestart}>
              重新看礼物
            </button>
          </div>
        </div>
      )}

      <div className="glass-panel cake-reward-shell">
        <RewardShelf rewards={rewards} />
      </div>
    </section>
  );
}

export default BirthdayCakeScene;
