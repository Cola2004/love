import { useMemo, type CSSProperties } from 'react';

interface FloatingDecorationsProps {
  density?: number;
}

type DecorItemType = 'balloon' | 'ribbon' | 'spark' | 'heart';

type DecorItem = {
  id: string;
  type: DecorItemType;
  left: number;
  bottom: number;
  scale: number;
  rotate: number;
  delay: number;
  duration: number;
  driftStart: number;
  driftEnd: number;
  wobbleStart: number;
  wobbleEnd: number;
  text?: string;
};

type DecorGroup = {
  id: string;
  left: number;
  delay: number;
  duration: number;
  swayX: number;
  swayXAlt: number;
  startOffset: number;
  scale: number;
  rotate: number;
  items: DecorItem[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const createSeeded = (seed: number) => {
  const x = Math.sin(seed * 97.231) * 43758.5453;
  return x - Math.floor(x);
};

function buildItems(groupIndex: number): DecorItem[] {
  const types: DecorItemType[] = ['balloon', 'ribbon', 'heart', 'balloon', 'ribbon'];
  const itemCount = 3 + (groupIndex % 3 === 0 ? 1 : 0);

  return Array.from({ length: itemCount }, (_, itemIndex) => {
    const seed = createSeeded(groupIndex * 17 + itemIndex * 13 + 11);
    const spread = createSeeded(groupIndex * 31 + itemIndex * 19 + 7);
    const type = types[(groupIndex + itemIndex) % types.length];
    const left = -18 + spread * 54;
    const bottom = 10 + seed * 78;
    const scale = 0.82 + seed * 0.42;
    const rotate = (seed - 0.5) * 26;
    const duration = 7.6 + spread * 3.8;
    const delay = -(itemIndex * 1.1 + groupIndex * 0.35);
    const driftStart = (seed - 0.5) * 14;
    const driftEnd = (spread - 0.5) * 20;
    const wobbleStart = (seed - 0.5) * 12;
    const wobbleEnd = (spread - 0.5) * 18;

    return {
      id: `decor-item-${groupIndex}-${itemIndex}`,
      type,
      left,
      bottom,
      scale,
      rotate,
      delay,
      duration,
      driftStart,
      driftEnd,
      wobbleStart,
      wobbleEnd,
      text: type === 'spark' ? (itemIndex % 2 === 0 ? '✦' : '✧') : type === 'heart' ? '♡' : undefined,
    };
  });
}

function FloatingDecorations({ density = 24 }: FloatingDecorationsProps) {
  const groupCount = clamp(Math.round(density / 30), 3, 5);

  const groups = useMemo<DecorGroup[]>(() => {
    return Array.from({ length: groupCount }, (_, index) => {
      const seed = createSeeded(index + 1);
      return {
        id: `decor-group-${index}`,
        left: 6 + ((index * 19.5) % 84),
        delay: index * 2,
        duration: 13.5 + (index % 3) * 1.8,
        swayX: (index % 2 === 0 ? 1 : -1) * (18 + index * 5),
        swayXAlt: (index % 2 === 0 ? -1 : 1) * (12 + index * 4),
        startOffset: 8 + index * 10,
        scale: 0.92 + seed * 0.22,
        rotate: (index % 2 === 0 ? 1 : -1) * (6 + index * 2.2),
        items: buildItems(index),
      };
    });
  }, [groupCount]);

  return (
    <div className="floating-layer" aria-hidden="true">
      {groups.map((group) => (
        <div
          key={group.id}
          className="floating-group"
          style={{
            left: `${group.left}%`,
            animationDelay: `${group.delay}s`,
            animationDuration: `${group.duration}s`,
            ['--float-x' as string]: `${group.swayX}px`,
            ['--float-x-alt' as string]: `${group.swayXAlt}px`,
            ['--float-start' as string]: `${group.startOffset}px`,
            ['--float-scale' as string]: `${group.scale}`,
            ['--float-rotate' as string]: `${group.rotate}deg`,
          }}
        >
          {group.items.map((item) => {
            const className =
              item.type === 'balloon'
                ? 'floating-particle floating-balloon'
                : item.type === 'ribbon'
                  ? 'floating-particle floating-ribbon'
                  : item.type === 'heart'
                    ? 'floating-particle floating-heart'
                    : 'floating-particle floating-spark';

            const style = {
              left: `${item.left}px`,
              bottom: `${item.bottom}px`,
              transform: `translate(-50%, 0) scale(${item.scale}) rotate(${item.rotate}deg)`,
              animationDelay: `${item.delay}s`,
              animationDuration: `${item.duration}s`,
              ['--item-drift-start' as string]: `${item.driftStart}px`,
              ['--item-drift-end' as string]: `${item.driftEnd}px`,
              ['--item-wobble-start' as string]: `${item.wobbleStart}px`,
              ['--item-wobble-end' as string]: `${item.wobbleEnd}px`,
            } satisfies CSSProperties;

            return (
              <span key={item.id} className={className} style={style}>
                {item.type === 'balloon' || item.type === 'ribbon' ? <i /> : item.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default FloatingDecorations;
