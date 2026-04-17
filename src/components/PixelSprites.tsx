import type { CSSProperties } from 'react';
import type { RewardDefinition } from '../shared/constants';

type SpriteDefinition = {
  pixels: readonly string[];
  palette: Record<string, string>;
};

type SpriteName =
  | 'girlBrown'
  | 'dogFace'
  | 'giftBox'
  | 'question'
  | 'boostCard'
  | 'heartRocket'
  | 'heart'
  | 'balloon'
  | 'envelope'
  | 'cake';

const SPRITES: Record<SpriteName, SpriteDefinition> = {
  girlBrown: {
    pixels: [
      '................',
      '......4444......',
      '.....444444.....',
      '....44444444....',
      '....44333344....',
      '....433333334...',
      '...43322223334..',
      '...43212221234..',
      '...43222222234..',
      '....422222224...',
      '....415555214...',
      '....415555214...',
      '...41555555514..',
      '...41115551114..',
      '...31115551113..',
      '....331..133....',
    ],
    palette: {
      '1': '#1b2a41',
      '2': '#f8e2d8',
      '3': '#f48ca8',
      '4': '#8e5a3c',
      '5': '#ffd1dc',
    },
  },
  dogFace: {
    pixels: [
      '................',
      '.....11..11.....',
      '....12211221....',
      '....12222221....',
      '...1222222221...',
      '..122233332221..',
      '..122322223221..',
      '..122322223221..',
      '..122233333221..',
      '...1222222221...',
      '..112233332211..',
      '.1222111122221..',
      '.1221111112221..',
      '..11..11..11....',
      '..11......11....',
      '................',
    ],
    palette: {
      '1': '#24304a',
      '2': '#f6d08c',
      '3': '#fff6ea',
    },
  },
  giftBox: {
    pixels: [
      '................',
      '......33........',
      '.....3313.......',
      '....3311133.....',
      '...111111111....',
      '...122213221....',
      '...122213221....',
      '...122213221....',
      '...122213221....',
      '...122213221....',
      '...144414441....',
      '...144414441....',
      '...111111111....',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#c94b62',
      '2': '#f5a1b6',
      '3': '#ffd45f',
      '4': '#f2e4f1',
    },
  },
  question: {
    pixels: [
      '................',
      '....11111111....',
      '...1222222221...',
      '...1222111221...',
      '...1111..1221...',
      '........12211...',
      '.......12211....',
      '......12211.....',
      '......1111......',
      '......1111......',
      '................',
      '......1111......',
      '......1111......',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#8b2f59',
      '2': '#ffd96e',
    },
  },
  heart: {
    pixels: [
      '................',
      '................',
      '....11....11....',
      '...1221..1221...',
      '..122221122221..',
      '..122222222221..',
      '...1222222221...',
      '....12222221....',
      '.....122221.....',
      '......1221......',
      '.......11.......',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#cc4c7d',
      '2': '#ff9cc0',
    },
  },
  boostCard: {
    pixels: [
      '................',
      '.......11.......',
      '......1221......',
      '......1221......',
      '.....1221.......',
      '....1221........',
      '...122111111....',
      '....1111221.....',
      '.......1221.....',
      '......1221......',
      '.....1221.......',
      '....11111111....',
      '................',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#b98712',
      '2': '#ffd34d',
    },
  },
  heartRocket: {
    pixels: [
      '................',
      '.......11.......',
      '......1221......',
      '.....123321.....',
      '....12333321....',
      '....12333321....',
      '....12333321....',
      '....12333321....',
      '.....123321.....',
      '.....112211.....',
      '....14455441....',
      '...1444555441...',
      '.....144441.....',
      '.....14..41.....',
      '....14....41....',
      '................',
    ],
    palette: {
      '1': '#1e2740',
      '2': '#ffb0ca',
      '3': '#ffffff',
      '4': '#ffcf63',
      '5': '#ff7f9d',
    },
  },
  balloon: {
    pixels: [
      '................',
      '......3333......',
      '.....344443.....',
      '....34444443....',
      '....34444443....',
      '....34444443....',
      '.....344443.....',
      '......3333......',
      '.......11.......',
      '.......11.......',
      '......11........',
      '......11........',
      '.....11.........',
      '.....11.........',
      '................',
      '................',
    ],
    palette: {
      '1': '#fff3f8',
      '3': '#8d2946',
      '4': '#ffa7c4',
    },
  },
  envelope: {
    pixels: [
      '................',
      '..111111111111..',
      '..122222222221..',
      '..123333333321..',
      '..123333333321..',
      '..123311113321..',
      '..123321123321..',
      '..123332233321..',
      '..123333333321..',
      '..122233333221..',
      '..111122221111..',
      '.....111111.....',
      '................',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#1f2942',
      '2': '#fff3da',
      '3': '#f3a2b8',
    },
  },
  cake: {
    pixels: [
      '................',
      '.......11.......',
      '.......21.......',
      '......1221......',
      '.....111111.....',
      '....13333331....',
      '...1332323331...',
      '...1333333331...',
      '...1444444441...',
      '...1455555541...',
      '...1455555541...',
      '...1444444441...',
      '....11111111....',
      '................',
      '................',
      '................',
    ],
    palette: {
      '1': '#20304f',
      '2': '#ffe36f',
      '3': '#ffadc3',
      '4': '#fff8f3',
      '5': '#f5d48f',
    },
  },
};

function getRewardSpriteName(reward: RewardDefinition): SpriteName {
  if (reward.id === 'companion-card') return 'dogFace';
  if (reward.id === 'boost-card') return 'boostCard';
  if (reward.id === 'love-boost') return 'heartRocket';
  if (reward.id === 'love-letter') return 'envelope';
  if (reward.id.startsWith('praise')) return 'heart';
  return 'giftBox';
}

interface PixelSpriteProps {
  name: SpriteName;
  size?: number;
  className?: string;
  title?: string;
  style?: CSSProperties;
}

export function PixelSprite({ name, size = 96, className = '', title, style }: PixelSpriteProps) {
  const sprite = SPRITES[name];
  const width = sprite.pixels[0]?.length ?? 0;
  const height = sprite.pixels.length;
  const cells = sprite.pixels.flatMap((row, y) =>
    row.split('').flatMap((cell, x) => {
      if (cell === '.' || !sprite.palette[cell]) return [];
      return [{ x, y, color: sprite.palette[cell] }];
    }),
  );

  return (
    <svg
      className={`pixel-sprite ${className}`.trim()}
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size / Math.max(width, 1)) * height}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      style={style}
      shapeRendering="crispEdges"
    >
      {title ? <title>{title}</title> : null}
      {cells.map((cell, index) => (
        <rect key={`${name}-${cell.x}-${cell.y}-${index}`} x={cell.x} y={cell.y} width="1" height="1" fill={cell.color} />
      ))}
    </svg>
  );
}

export function PixelRewardIcon({ reward, size = 82, className = '' }: { reward: RewardDefinition; size?: number; className?: string }) {
  return <PixelSprite name={getRewardSpriteName(reward)} size={size} className={className} title={reward.title} />;
}

export function PixelHeroGirl({ size = 128, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="girlBrown" size={size} className={className} title="像素女孩" />;
}

export function PixelQuestionMarker({ size = 64, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="question" size={size} className={className} title="奖励问号" />;
}

export function PixelDog({ size = 86, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="dogFace" size={size} className={className} title="像素小狗" />;
}

export function PixelGift({ size = 72, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="giftBox" size={size} className={className} title="像素礼盒" />;
}

export function PixelHeart({ size = 54, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="heart" size={size} className={className} title="像素爱心" />;
}

export function PixelBalloon({ size = 54, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="balloon" size={size} className={className} title="像素气球" />;
}

export function PixelEnvelope({ size = 72, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="envelope" size={size} className={className} title="像素信封" />;
}

export function PixelCake({ size = 88, className = '' }: { size?: number; className?: string }) {
  return <PixelSprite name="cake" size={size} className={className} title="像素蛋糕" />;
}
