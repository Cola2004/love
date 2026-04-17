import { useEffect, useMemo, useRef, useState } from 'react';
import BagInventory from './BagInventory';
import JumpStageScene, { type StageTheme, type StageTileData } from './JumpStageScene';
import RewardRevealModal from './RewardRevealModal';
import { PixelHeart } from './PixelSprites';
import {
  DISPLAY_TOTAL_STEPS,
  END_REWARD_SET,
  FIRST_BOOST_STEP,
  LOVE_BOOST_STEP,
  MESSAGE_POOL,
  REWARD_LIBRARY,
  TOTAL_STEPS,
  type RewardDefinition,
} from '../shared/constants';
import {
  clamp,
  createRewardDrops,
  getStageAppearance,
  pickRandom,
  shuffleArray,
} from '../shared/utils';
import { useAudio } from '../audio/AudioProvider';

interface JumpGameProps {
  onComplete: (rewards: RewardDefinition[]) => void;
  onGoHome: () => void;
}

type SpeechMode = 'idle' | 'cheer' | 'soft';

type HeroPose = {
  x: number;
  y: number;
  rotation: number;
  fallen?: boolean;
};

type AnimationState = {
  kind: 'success' | 'fail' | 'return';
  fromStep: number;
  toStep: number;
};

type SpecialFlight = {
  kind: 'boost' | 'loveBoost';
  progress: number;
};

type WorldTile = StageTileData & {
  gapFromPrev: number;
};

const CAMERA_LEAD_DESKTOP = 180;
const CAMERA_LEAD_MOBILE = 116;
const TILE_SURFACE_OFFSET = 82;

function addUniqueReward(list: RewardDefinition[], reward: RewardDefinition) {
  return list.some((item) => item.id === reward.id) ? list : [...list, reward];
}

function getCameraLead() {
  if (typeof window !== 'undefined' && window.innerWidth <= 640) return CAMERA_LEAD_MOBILE;
  return CAMERA_LEAD_DESKTOP;
}

function getTheme(step: number): StageTheme {
  if (step >= LOVE_BOOST_STEP) return 'heartnight';
  if (step >= FIRST_BOOST_STEP) return 'sea';
  return 'meadow';
}

function avoidFour(value: number) {
  const hasFour = (input: number) => String(Math.round(input)).includes('4');
  if (!hasFour(value)) return value;
  for (let offset = 1; offset <= 12; offset += 1) {
    const lower = value - offset;
    const upper = value + offset;
    if (lower >= 26 && !hasFour(lower)) return lower;
    if (upper <= 78 && !hasFour(upper)) return upper;
  }
  return value;
}

function JumpGame({ onComplete }: JumpGameProps) {
  const { playSfx, unlock } = useAudio();
  const holdIntervalRef = useRef<number | null>(null);
  const jumpFrameRef = useRef<number | null>(null);
  const progressFrameRef = useRef<number | null>(null);
  const sessionSeedRef = useRef(Math.floor(Math.random() * 1000000) + 1);
  const displayStepRef = useRef(1);

  const seeded = (step: number, offset = 0) => {
    const value = Math.sin((step + 1) * 91.73 + sessionSeedRef.current * 0.0017 + offset * 13.17) * 43758.5453;
    return value - Math.floor(value);
  };

  const [praiseRewards] = useState<RewardDefinition[]>(() =>
    shuffleArray([REWARD_LIBRARY.praiseA, REWARD_LIBRARY.praiseB, REWARD_LIBRARY.praiseC]),
  );
  const [currentStep, setCurrentStep] = useState(1);
  const [displayStep, setDisplayStep] = useState(1);
  const [power, setPower] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [speech, setSpeech] = useState('先把眼前这一格看稳。');
  const [, setSpeechMode] = useState<SpeechMode>('idle');
  const [activeReward, setActiveReward] = useState<RewardDefinition | null>(null);
  const [trinkets, setTrinkets] = useState<RewardDefinition[]>([]);
  const [cameraX, setCameraX] = useState(0);
  const [hero, setHero] = useState<HeroPose>({ x: 0, y: 0, rotation: 0 });
  const [failureOpen, setFailureOpen] = useState(false);
  const [animationState, setAnimationState] = useState<AnimationState | null>(null);
  const [themeOverride, setThemeOverride] = useState<StageTheme>('meadow');
  const [specialFlight, setSpecialFlight] = useState<SpecialFlight | null>(null);

  useEffect(() => {
    displayStepRef.current = displayStep;
  }, [displayStep]);

  const worldTiles = useMemo<WorldTile[]>(() => {
    const tiles: WorldTile[] = [];
    let x = 150;
    let y = 12;
    for (let step = 1; step <= TOTAL_STEPS + 2; step += 1) {
      const width = 132 + Math.round(seeded(step, 1) * 26);
      if (step > 1) {
        const distance = 150 + Math.round(seeded(step, 2) * 96);
        const rise = Math.round((seeded(step, 3) - 0.5) * 64);
        const cadenceLift = step % 3 === 0 ? 14 : step % 3 === 1 ? -8 : 8;
        x += distance;
        y = clamp(y + rise + cadenceLift, 0, 132);
      }
      tiles[step] = {
        step,
        x,
        y,
        width,
        gapFromPrev: step === 1 ? 0 : x - (tiles[step - 1]?.x ?? 0),
        appearance: getStageAppearance(step + Math.floor(sessionSeedRef.current % 7)),
        hasReward: false,
      };
    }
    return tiles;
  }, []);

  const rewardDrops = useMemo(() => createRewardDrops(praiseRewards), [praiseRewards]);
  const rewardMap = useMemo(() => new Map(rewardDrops.map((drop) => [drop.step, drop.reward])), [rewardDrops]);

  const paintedTiles = useMemo(
    () => worldTiles.map((tile, index) => (tile ? { ...tile, hasReward: rewardMap.has(index) } : tile)),
    [rewardMap, worldTiles],
  );

  const getHeroIdlePose = (step: number): HeroPose => {
    const tile = paintedTiles[step];
    return {
      x: tile.x,
      y: 26 + tile.y + TILE_SURFACE_OFFSET,
      rotation: 0,
    };
  };

  useEffect(() => {
    const idle = getHeroIdlePose(1);
    setHero(idle);
    setCameraX(paintedTiles[1].x);
    setThemeOverride('meadow');
  }, [paintedTiles]);

  const totalCollectible = rewardDrops.filter((drop) => drop.reward.kind !== 'boost').length;

  const nextStep = Math.min(currentStep + 1, TOTAL_STEPS);
  const currentTile = paintedTiles[currentStep];
  const nextTile = paintedTiles[Math.min(currentStep + 1, TOTAL_STEPS + 1)];
  const phase = themeOverride;
  const baseTargetPercent = clamp(
    Math.round(26 + (nextTile.gapFromPrev - 150) * 0.18 + Math.max(0, nextTile.y - currentTile.y) * 0.12 + seeded(currentStep, 77) * 8),
    26,
    78,
  );
  const targetPercent = avoidFour(baseTargetPercent);

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
      if (jumpFrameRef.current) window.cancelAnimationFrame(jumpFrameRef.current);
      if (progressFrameRef.current) window.cancelAnimationFrame(progressFrameRef.current);
    };
  }, []);

  const collectedRewards = useMemo(() => {
    const unique = new Map<string, RewardDefinition>();
    trinkets.forEach((reward) => unique.set(reward.id, reward));
    return [...unique.values()];
  }, [trinkets]);

  const finalRewards = useMemo(() => {
    const map = new Map<string, RewardDefinition>();
    [...END_REWARD_SET, ...collectedRewards].forEach((reward) => {
      if (reward.kind !== 'boost') map.set(reward.id, reward);
    });
    return [...map.values()];
  }, [collectedRewards]);

  const updateSpeech = (type: keyof typeof MESSAGE_POOL) => {
    setSpeech(pickRandom(MESSAGE_POOL[type]));
    setSpeechMode(type === 'fail' ? 'soft' : type === 'reward' || type === 'boost' || type === 'loveBoost' ? 'cheer' : 'idle');
  };

  const clearHolding = () => {
    setIsHolding(false);
    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  const animateDisplayTo = (target: number, duration = 980) => {
    const safeTarget = clamp(Math.round(target), 1, DISPLAY_TOTAL_STEPS);
    if (progressFrameRef.current) {
      window.cancelAnimationFrame(progressFrameRef.current);
      progressFrameRef.current = null;
    }
    const startValue = displayStepRef.current;
    if (safeTarget <= startValue) {
      setDisplayStep(safeTarget);
      return;
    }
    const startedAt = performance.now();

    const tick = (now: number) => {
      const ratio = clamp((now - startedAt) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const value = Math.round(startValue + (safeTarget - startValue) * eased);
      setDisplayStep(value);
      if (ratio < 1) {
        progressFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        progressFrameRef.current = null;
      }
    };

    progressFrameRef.current = window.requestAnimationFrame(tick);
  };

  const incrementDisplayByOne = (landedStep: number) => {
    if (landedStep >= TOTAL_STEPS) {
      setDisplayStep(DISPLAY_TOTAL_STEPS);
      return;
    }
    setDisplayStep((value) => Math.min(DISPLAY_TOTAL_STEPS - 1, value + 1));
  };

  const visibleTiles = useMemo(() => {
    const start = Math.max(1, currentStep);
    const end = Math.min(TOTAL_STEPS, currentStep + 2);
    return paintedTiles.slice(start, end + 1).filter(Boolean);
  }, [currentStep, paintedTiles]);

  const finishJump = (landedStep: number) => {
    const reward = rewardMap.get(landedStep);
    setCurrentStep(landedStep);
    setIsJumping(false);
    setPower(0);
    playSfx('landSuccess', { volume: landedStep >= TOTAL_STEPS ? 0.58 : 0.46 });
    setAnimationState(null);
    setHero(getHeroIdlePose(landedStep));
    setCameraX(paintedTiles[landedStep].x);
    incrementDisplayByOne(landedStep);

    if (reward) {
      setTrinkets((items) => addUniqueReward(items, reward));
      if (reward.id === REWARD_LIBRARY.boost.id) {
        updateSpeech('boost');
      } else if (reward.id === REWARD_LIBRARY.loveBoost.id) {
        updateSpeech('loveBoost');
      } else {
        updateSpeech('reward');
      }
      playSfx('rewardPickup', { volume: reward.kind === 'boost' ? 0.54 : 0.5 });
      setActiveReward(reward);
      return;
    }

    if (landedStep >= TOTAL_STEPS) {
      updateSpeech('cake');
      window.setTimeout(() => onComplete(finalRewards), 260);
      return;
    }

    setThemeOverride(getTheme(landedStep));
    updateSpeech(landedStep >= TOTAL_STEPS - 4 ? 'finalStretch' : 'normal');
  };

  const runAnimation = (type: 'success' | 'fail' | 'return', onDone?: () => void) => {
    const fromTile = paintedTiles[currentStep];
    const toTile = paintedTiles[Math.min(currentStep + 1, TOTAL_STEPS + 1)];
    const startHero = getHeroIdlePose(currentStep);
    const startCamera = paintedTiles[currentStep].x;
    const gap = toTile.x - fromTile.x;
    const rise = toTile.y - fromTile.y;
    const ratio = power / Math.max(targetPercent, 1);
    const jumpProfile = power < 38 ? 'short' : power > 68 ? 'long' : 'medium';
    const profilePeak = jumpProfile === 'short' ? 118 : jumpProfile === 'long' ? 172 : 144;
    const profileDuration = jumpProfile === 'short' ? 700 : jumpProfile === 'long' ? 920 : 810;
    const lowDistance = fromTile.x + gap * clamp(0.36 + ratio * 0.42, 0.32, 0.84);
    const highDistance = fromTile.x + gap + clamp((ratio - 1) * gap * 0.62 + 74, 42, 166);
    const failX = ratio < 1 ? lowDistance : highDistance;
    const failSurface = ratio < 1 ? fromTile.y + 18 : toTile.y + 12;
    const endHero =
      type === 'success'
        ? getHeroIdlePose(Math.min(currentStep + 1, TOTAL_STEPS))
        : type === 'return'
          ? getHeroIdlePose(currentStep)
          : { x: failX, y: 24 + failSurface, rotation: ratio < 1 ? -58 : 68, fallen: true };
    const endCamera =
      type === 'success'
        ? toTile.x
        : type === 'return'
          ? paintedTiles[currentStep].x
          : failX;
    const peak = type === 'return' ? 44 : profilePeak + Math.abs(gap) * 0.1 + Math.abs(rise) * 0.46;
    const duration = type === 'success' ? profileDuration : type === 'return' ? 460 : profileDuration + 110;
    const startTime = performance.now();
    setAnimationState({ kind: type, fromStep: currentStep, toStep: nextStep });

    const tick = (now: number) => {
      const p = clamp((now - startTime) / duration, 0, 1);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const arc = Math.sin(Math.PI * p) * peak;
      const fallDrop = type === 'fail' ? Math.max(0, p - 0.62) * 260 : 0;
      const x = startHero.x + (endHero.x - startHero.x) * eased;
      const y = startHero.y + (endHero.y - startHero.y) * eased + arc - fallDrop;
      const rotation = startHero.rotation + (endHero.rotation - startHero.rotation) * eased + (type === 'success' ? (-18 + 36 * p) : 0);
      setHero({ x, y, rotation, fallen: type === 'fail' && p > 0.78 });
      setCameraX(startCamera + (endCamera - startCamera) * eased);

      if (p < 1) {
        jumpFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        jumpFrameRef.current = null;
        onDone?.();
      }
    };

    jumpFrameRef.current = window.requestAnimationFrame(tick);
  };

  const handleSuccess = () => {
    setIsJumping(true);
    runAnimation('success', () => finishJump(nextStep));
  };

  const handleFailure = () => {
    setIsJumping(true);
    updateSpeech('fail');
    runAnimation('fail', () => {
      playSfx('failure', { volume: 0.5 });
      setIsJumping(false);
      setPower(0);
      setFailureOpen(true);
    });
  };

  const releaseJump = () => {
    if (!isHolding || isJumping || activeReward || failureOpen) return;
    clearHolding();
    playSfx('jump', { volume: 0.42, playbackRate: 1.02 });
    if (Math.abs(power - targetPercent) <= 7) {
      handleSuccess();
    } else {
      handleFailure();
    }
  };

  const startHolding = () => {
    if (isJumping || activeReward || failureOpen) return;
    void unlock();
    clearHolding();
    setIsHolding(true);
    setPower(0);
    holdIntervalRef.current = window.setInterval(() => {
      setPower((value) => {
        if (value >= 100) return 0;
        return clamp(value + 2.1, 0, 100);
      });
    }, 18);
  };

  const closeReward = () => {
    const reward = activeReward;
    setActiveReward(null);

    if (reward?.id === REWARD_LIBRARY.boost.id) {
      startSpecialFlight('boost');
      return;
    }

    if (reward?.id === REWARD_LIBRARY.loveBoost.id) {
      startSpecialFlight('loveBoost');
      return;
    }

    if (currentStep >= TOTAL_STEPS) {
      setDisplayStep(DISPLAY_TOTAL_STEPS);
      window.setTimeout(() => onComplete(finalRewards), 180);
      return;
    }

    if (reward?.id === REWARD_LIBRARY.plush.id) {
      updateSpeech('cake');
      return;
    }

    updateSpeech(currentStep >= TOTAL_STEPS - 4 ? 'finalStretch' : 'normal');
  };


  const startSpecialFlight = (kind: 'boost' | 'loveBoost') => {
    const startStep = currentStep;
    const targetStep = Math.min(currentStep + 1, TOTAL_STEPS);
    const startHero = getHeroIdlePose(startStep);
    const endHero = getHeroIdlePose(targetStep);
    const startCamera = paintedTiles[startStep].x;
    const endCamera = paintedTiles[targetStep].x;
    const duration = 2000;
    const arcPeak = kind === 'loveBoost' ? 258 : 208;
    const targetTheme: StageTheme = kind === 'loveBoost' ? 'heartnight' : 'sea';
    const startTime = performance.now();
    let themeShifted = false;

    setIsJumping(true);
    playSfx(kind === 'loveBoost' ? 'loveBoost' : 'speedCard', { volume: kind === 'loveBoost' ? 0.58 : 0.54 });
    setSpecialFlight({ kind, progress: 0 });
    setSpeech(kind === 'loveBoost' ? '抓稳啦，这一程会踩着小火箭直接飞进夜空。' : '抓稳啦，这一程会在空中划一道长弧，直接落到海边。');

    const tick = (now: number) => {
      const progress = clamp((now - startTime) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const arc = Math.sin(Math.PI * progress) * arcPeak;
      const x = startHero.x + (endHero.x - startHero.x) * eased;
      const y = startHero.y + (endHero.y - startHero.y) * eased + arc;
      const rotation = kind === 'loveBoost' ? 4 + progress * 26 : 2 + progress * 14;

      if (!themeShifted && progress >= (kind === 'loveBoost' ? 0.32 : 0.62)) {
        setThemeOverride(targetTheme);
        themeShifted = true;
      }

      setSpecialFlight({ kind, progress });
      setHero({ x, y, rotation });
      setCameraX(startCamera + (endCamera - startCamera) * eased);

      if (progress < 1) {
        jumpFrameRef.current = window.requestAnimationFrame(tick);
        return;
      }

      jumpFrameRef.current = null;
      setSpecialFlight(null);
      setCurrentStep(targetStep);
      setHero(getHeroIdlePose(targetStep));
      setCameraX(paintedTiles[targetStep].x);
      setIsJumping(false);
      setThemeOverride(targetTheme);
      incrementDisplayByOne(targetStep);

      if (kind === 'boost') {
        animateDisplayTo(Math.max(displayStepRef.current + 78, 96), 900);
        updateSpeech('normal');
      } else {
        animateDisplayTo(DISPLAY_TOTAL_STEPS - (TOTAL_STEPS - targetStep), 1150);
        updateSpeech('finalStretch');
      }
    };

    jumpFrameRef.current = window.requestAnimationFrame(tick);
  };

  const retryFromCurrent = () => {
    setFailureOpen(false);
    setIsJumping(true);
    runAnimation('return', () => {
      setHero(getHeroIdlePose(currentStep));
      setCameraX(paintedTiles[currentStep].x);
      setIsJumping(false);
      setAnimationState(null);
      updateSpeech('normal');
    });
  };

  return (
    <section className="game-layout refined-game-layout pixel-vibes-shell neo-game-shell">
      <div className="game-sticky-shell glass-panel soft-panel premium-sticky-shell refined-sticky-shell pixel-panel-soft neo-game-panel">
        <div className="jump-viewport jump-viewport-3d tall-viewport full-screen-jump-shell polished-jump-shell neo-jump-shell">
          <JumpStageScene
            cameraX={cameraX}
            displayStep={displayStep}
            phase={phase}
            tiles={visibleTiles}
            hero={hero}
            power={power}
            isHolding={isHolding}
            isJumping={isJumping}
            specialFlight={specialFlight}
          />

          <div className="stage-overlay stage-overlay-top compact-overlay-top lighter-overlay refined-stage-overlay neo-stage-overlay">
            <div className="stage-chip-stack single-chip">
              <div className="stage-chip active">第 {displayStep} / {DISPLAY_TOTAL_STEPS} 格</div>
            </div>
            <div className="stage-bubble refined-stage-bubble neo-stage-bubble" aria-live="polite">{speech}</div>
          </div>
        </div>

        <div className="game-controls-stack premium-controls-stack compact-controls-stack neo-controls-stack">
          <div className="jump-action-wrap">
            <button
              type="button"
              aria-label="按住蓄力，松开起跳"
              className={`jump-pad heart-pad pixel-jump-button ${isHolding ? 'active' : ''}`}
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture?.(event.pointerId);
                startHolding();
              }}
              onPointerUp={(event) => {
                event.preventDefault();
                releaseJump();
              }}
              onPointerCancel={(event) => {
                event.preventDefault();
                releaseJump();
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') releaseJump();
              }}
              onContextMenu={(event) => event.preventDefault()}
              onDragStart={(event) => event.preventDefault()}
              disabled={!!activeReward || isJumping || failureOpen}
            >
              <span className="sr-only">按住蓄力，松开起跳</span>
              <span className="jump-pad-core pixel-jump-pad-core">
                <span className="jump-pad-ring jump-pad-ring-outer" />
                <span className="jump-pad-ring jump-pad-ring-inner" />
                <span className="jump-pad-icon pixel-jump-pad-icon" aria-hidden="true">
                  <PixelHeart size={54} className="pixel-button-heart" />
                </span>
              </span>
            </button>
            <div className="jump-pad-caption pixel-caption-soft neo-jump-caption">
              <strong>按住蓄力，松开起跳</strong>
              <small>从左往右跳。前方格子上有问号时，落到那一格就会触发奖励。</small>
            </div>
          </div>

          <div className="power-card soft-panel premium-power-card compact-power-card pixel-panel-soft neo-power-card">
            <div className="power-head">
              <strong>蓄力条</strong>
              <span>{Math.round(power)}%</span>
            </div>
            <div className="power-track">
              <div className="power-fill" style={{ width: `${power}%` }} />
              <div className="power-target-zone" style={{ left: `${targetPercent}%` }}>
                <div className="power-target-core" />
              </div>
            </div>
            <p>每一格的高低和距离会变化。越靠近 {targetPercent}% ，这一跳越容易落稳。</p>
          </div>
        </div>
      </div>

      <div className="game-bottom-grid single-column-grid compact-bottom-grid">
        <BagInventory
          permanentRewards={[]}
          trinkets={trinkets.filter((item) => item.kind !== 'boost')}
          droppedTrinkets={[]}
          totalCollectible={totalCollectible}
        />
      </div>

      {activeReward && <RewardRevealModal reward={activeReward} onClose={closeReward} />}

      {failureOpen && (
        <div className="modal-overlay neo-modal-overlay" role="dialog" aria-modal="true">
          <div className="reward-modal glass-panel pixel-reward-modal pixel-panel-soft neo-fail-modal">
            <div className="hero-badge soft pixel-badge">落地失败</div>
            <h3>别怕宝宝</h3>
            <p>老公把你扶起来，我们再试一次！</p>
            <div className="neo-fail-card">
              这一跳没有落稳，回到上一格重新来就好。背景和视角也会一起回去，不会丢掉已经拿到的奖励。
            </div>
            <button className="primary-button full-width" onClick={retryFromCurrent}>
              确定，我们再试一次
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default JumpGame;
