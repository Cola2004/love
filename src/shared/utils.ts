import { FIRST_BOOST_STEP, LOVE_BOOST_STEP, REWARD_LIBRARY, RewardDefinition, TOTAL_STEPS } from './constants';

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const createSeededRandom = (seed = 1) => {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;

  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

export const pickRandom = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)] as T;

export const shuffleArray = <T,>(list: readonly T[]) => {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

export interface SceneLayout {
  nextBlock: [number, number, number];
  prevBlock: [number, number, number];
  targetPower: number;
  currentPalette: number;
  nextPalette: number;
  prevPalette: number;
}

export const BLOCK_PALETTES = [
  { top: '#ffcad8', left: '#d68ba4', right: '#efadc0', accent: '#fff3f7', icon: '#d96590' },
  { top: '#ffd985', left: '#d69f4a', right: '#efbd65', accent: '#fff5cf', icon: '#f1b646' },
  { top: '#f7bfd1', left: '#d8829d', right: '#eb9db6', accent: '#fff1f7', icon: '#d66286' },
  { top: '#c6e8c6', left: '#8bbc8e', right: '#a7d5aa', accent: '#eefcec', icon: '#69a56f' },
  { top: '#d8ccff', left: '#a393df', right: '#bbb0f4', accent: '#f3efff', icon: '#8d79dc' },
  { top: '#ffe4b5', left: '#e1b677', right: '#f0ca91', accent: '#fff7e7', icon: '#d99539' },
] as const;

export type StageMotif = 'heart' | 'star' | 'flower';
export type StageVariant = 'box' | 'rounded' | 'cylinder';

export interface StageAppearance {
  scale: number;
  motif: StageMotif;
  variant: StageVariant;
  paletteIndex: number;
}

export const getStageAppearance = (step: number): StageAppearance => {
  const value = Math.sin(step * 91.73) * 43758.5453;
  const seed = value - Math.floor(value);
  const variants: StageVariant[] = ['box', 'rounded', 'cylinder'];
  const motifs: StageMotif[] = ['heart', 'star', 'flower'];
  const basePalette = Math.floor(((seed + 0.17) * 1000) % BLOCK_PALETTES.length);
  const prevPalette = step > 1 ? getStageAppearance(step - 1).paletteIndex : -1;
  const paletteIndex = basePalette === prevPalette ? (basePalette + 1) % BLOCK_PALETTES.length : basePalette;
  return {
    scale: 0.8 + seed * 0.08,
    motif: motifs[Math.floor((seed + 0.31) * 10) % motifs.length],
    variant: variants[Math.floor((seed + 0.57) * 10) % variants.length],
    paletteIndex,
  };
};

export const getSceneLayout = (step: number): SceneLayout => {
  const random = createSeededRandom(step * 7919 + 17);
  const laneOffset = (random() - 0.5) * 1.15;
  const nextOffset = laneOffset + (random() - 0.5) * 0.95;
  const prevOffset = laneOffset - (random() - 0.5) * 0.6;

  return {
    nextBlock: [nextOffset, 0, -2.4 - random() * 0.22],
    prevBlock: [prevOffset, 0, 4.45 + random() * 0.18],
    targetPower: clamp(34 + Math.round(random() * 30), 28, 78),
    currentPalette: step % BLOCK_PALETTES.length,
    nextPalette: (step + 1) % BLOCK_PALETTES.length,
    prevPalette: (step + BLOCK_PALETTES.length - 1) % BLOCK_PALETTES.length,
  };
};

export interface RewardDrop {
  step: number;
  reward: RewardDefinition;
}

export const createRewardDrops = (praiseRewards: RewardDefinition[]): RewardDrop[] => [
  { step: 4, reward: REWARD_LIBRARY.candy },
  { step: 7, reward: praiseRewards[0] ?? REWARD_LIBRARY.praiseA },
  { step: 10, reward: REWARD_LIBRARY.milkTea },
  { step: FIRST_BOOST_STEP, reward: REWARD_LIBRARY.boost },
  { step: 16, reward: praiseRewards[1] ?? REWARD_LIBRARY.praiseB },
  { step: 17, reward: REWARD_LIBRARY.letter },
  { step: LOVE_BOOST_STEP, reward: REWARD_LIBRARY.loveBoost },
  { step: 22, reward: praiseRewards[2] ?? REWARD_LIBRARY.praiseC },
  { step: 23, reward: REWARD_LIBRARY.companion },
  { step: 24, reward: REWARD_LIBRARY.plush },
];

export const isNearSuccess = (power: number, target: number) => Math.abs(power - target) <= 7;

export const getProgressRatio = (currentStep: number) => currentStep / TOTAL_STEPS;
