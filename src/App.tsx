import { useEffect, useRef, useState } from 'react';
import './App.css';

type Star = {
  x: number;
  y: number;
  r: number;
  twinkle: number;
  phase: number;
};

type HeartParticle = {
  tx: number;
  ty: number;
  angle: number;
  orbit: number;
  spin: number;
  sway: number;
  size: number;
  hue: number;
  delay: number;
  alpha: number;
};

const MESSAGE = '常淼淼我喜欢你';
const FORMATION_MS = 4800;
const TEXT_MS = 5600;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function heartPoint(theta: number, scale: number) {
  const x = 16 * Math.sin(theta) ** 3;
  const y =
    13 * Math.cos(theta) -
    5 * Math.cos(2 * theta) -
    2 * Math.cos(3 * theta) -
    Math.cos(4 * theta);

  return {
    x: x * scale,
    y: -y * scale,
  };
}

function buildScene(width: number, height: number) {
  const minSide = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2 - minSide * 0.02;
  const scale = Math.max(7.2, minSide / 42);
  const particleCount = width < 520 ? 680 : width < 900 ? 920 : 1180;
  const starsCount = width < 520 ? 70 : 110;

  const stars: Star[] = Array.from({ length: starsCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.7 + 0.5,
    twinkle: Math.random() * 0.7 + 0.35,
    phase: Math.random() * Math.PI * 2,
  }));

  const particles: HeartParticle[] = [];

  for (let i = 0; i < particleCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const base = heartPoint(theta, scale);
    const thickness = (Math.random() - 0.5) * scale * 1.55;
    const jitterAngle = theta + Math.PI / 2;
    const tx = cx + base.x + Math.cos(jitterAngle) * thickness * 0.6;
    const ty = cy + base.y + Math.sin(jitterAngle) * thickness;

    particles.push({
      tx,
      ty,
      angle: Math.random() * Math.PI * 2,
      orbit: lerp(minSide * 0.08, minSide * 0.46, Math.random()),
      spin: lerp(0.65, 1.7, Math.random()) * (Math.random() > 0.5 ? 1 : -1),
      sway: Math.random() * 100,
      size: lerp(1.1, width < 520 ? 3.2 : 3.9, Math.random()),
      hue: lerp(330, 42, Math.random()),
      delay: Math.random() * 850,
      alpha: lerp(0.46, 0.95, Math.random()),
    });
  }

  return { cx, cy, scale, stars, particles };
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const [replayKey, setReplayKey] = useState(0);
  const [formed, setFormed] = useState(false);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    setFormed(false);
    setShowText(false);

    const formedTimer = window.setTimeout(() => setFormed(true), FORMATION_MS - 350);
    const textTimer = window.setTimeout(() => setShowText(true), TEXT_MS);

    return () => {
      window.clearTimeout(formedTimer);
      window.clearTimeout(textTimer);
    };
  }, [replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scene = buildScene(width, height);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildScene(width, height);
    };

    resize();
    startRef.current = performance.now();

    const drawBackground = (elapsed: number) => {
      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#050816');
      gradient.addColorStop(0.48, '#140e2d');
      gradient.addColorStop(1, '#261236');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      const hazeA = context.createRadialGradient(scene.cx, scene.cy - height * 0.15, 0, scene.cx, scene.cy - height * 0.15, width * 0.45);
      hazeA.addColorStop(0, 'rgba(255, 76, 146, 0.18)');
      hazeA.addColorStop(1, 'rgba(255, 76, 146, 0)');
      context.fillStyle = hazeA;
      context.fillRect(0, 0, width, height);

      const hazeB = context.createRadialGradient(scene.cx, scene.cy + height * 0.04, 0, scene.cx, scene.cy + height * 0.04, width * 0.42);
      hazeB.addColorStop(0, 'rgba(131, 90, 255, 0.14)');
      hazeB.addColorStop(1, 'rgba(131, 90, 255, 0)');
      context.fillStyle = hazeB;
      context.fillRect(0, 0, width, height);

      for (const star of scene.stars) {
        const alpha = 0.24 + ((Math.sin(elapsed * 0.0016 * star.twinkle + star.phase) + 1) / 2) * 0.68;
        context.beginPath();
        context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        context.fill();
      }
    };

    const drawHeart = (now: number) => {
      const elapsed = now - startRef.current;
      context.clearRect(0, 0, width, height);
      drawBackground(elapsed);

      const formationRaw = clamp(elapsed / FORMATION_MS, 0, 1);
      const formation = easeOutCubic(formationRaw);
      const pulse = 1 + Math.sin(Math.max(0, elapsed - FORMATION_MS) * 0.0052) * 0.042 * clamp((elapsed - FORMATION_MS) / 1200, 0, 1);
      const ringAlpha = clamp((formationRaw - 0.5) / 0.4, 0, 1) * 0.42;

      if (ringAlpha > 0) {
        context.beginPath();
        context.strokeStyle = `rgba(255, 138, 200, ${ringAlpha})`;
        context.lineWidth = 1.25;
        context.shadowBlur = 24;
        context.shadowColor = 'rgba(255, 94, 170, 0.4)';
        context.arc(scene.cx, scene.cy + 10, scene.scale * (19 + Math.sin(elapsed * 0.002) * 0.8), 0, Math.PI * 2);
        context.stroke();
        context.shadowBlur = 0;
      }

      for (const particle of scene.particles) {
        const local = easeInOutSine(clamp((elapsed - particle.delay) / (FORMATION_MS - particle.delay * 0.45), 0, 1));
        const swirlRadius = lerp(Math.max(width, height) * 0.57 + particle.orbit, particle.orbit * 0.18, local);
        const drift = (1 - local) * 24;
        const swirlX =
          scene.cx +
          Math.cos(particle.angle + elapsed * 0.0012 * particle.spin) * swirlRadius +
          Math.sin(elapsed * 0.0024 + particle.sway) * drift;
        const swirlY =
          scene.cy +
          Math.sin((particle.angle + elapsed * 0.001 * particle.spin) * 1.22) * swirlRadius * 0.58 +
          Math.cos(elapsed * 0.002 + particle.sway) * drift * 0.7;

        const targetX = scene.cx + (particle.tx - scene.cx) * pulse;
        const targetY = scene.cy + (particle.ty - scene.cy) * pulse;
        const x = lerp(swirlX, targetX, local);
        const y = lerp(swirlY, targetY, local);
        const glow = particle.size * (1.8 + local * 1.4);
        const alpha = particle.alpha * (0.28 + local * 0.9);

        context.beginPath();
        context.fillStyle = `hsla(${particle.hue}, 96%, ${lerp(64, 76, local)}%, ${alpha})`;
        context.shadowBlur = glow * 3.2;
        context.shadowColor = `hsla(${particle.hue}, 100%, 72%, ${alpha})`;
        context.arc(x, y, particle.size + local * 0.9, 0, Math.PI * 2);
        context.fill();
      }

      context.shadowBlur = 0;

      if (formationRaw > 0.76) {
        const shimmerCount = width < 520 ? 24 : 36;
        const shimmerProgress = clamp((elapsed - FORMATION_MS + 600) / 1600, 0, 1);
        for (let i = 0; i < shimmerCount; i += 1) {
          const theta = (i / shimmerCount) * Math.PI * 2 + elapsed * 0.00075;
          const base = heartPoint(theta, scene.scale * pulse * 1.015);
          const sparkleAlpha = (0.16 + Math.sin(elapsed * 0.004 + i) * 0.14) * shimmerProgress;
          const x = scene.cx + base.x * 1.02;
          const y = scene.cy + base.y * 1.02;
          context.beginPath();
          context.fillStyle = `rgba(255, 247, 255, ${sparkleAlpha})`;
          context.arc(x, y, 1.3 + (i % 3) * 0.45, 0, Math.PI * 2);
          context.fill();
        }
      }

      rafRef.current = window.requestAnimationFrame(drawHeart);
    };

    rafRef.current = window.requestAnimationFrame(drawHeart);
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [replayKey]);

  return (
    <main className="heart-page" onClick={() => setReplayKey((value) => value + 1)}>
      <canvas ref={canvasRef} className="heart-canvas" aria-hidden="true" />

      <div className="ambient ambient-a" aria-hidden="true" />
      <div className="ambient ambient-b" aria-hidden="true" />
      <div className="ambient ambient-c" aria-hidden="true" />

      <section className="hero-copy-layer">
        <div className={`message-shell ${showText ? 'is-visible' : ''}`}>
          <p className="eyebrow">for Carrie</p>
          <h1>{MESSAGE}</h1>
          <div className="message-line" aria-hidden="true" />
        </div>

        <div className={`hint ${formed ? 'is-visible' : ''}`}>
          轻触屏幕，再看一次心动成型
        </div>
      </section>
    </main>
  );
}

export default App;
