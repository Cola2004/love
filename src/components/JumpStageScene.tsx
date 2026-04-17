import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { BLOCK_PALETTES, type StageAppearance } from '../shared/utils';
import { PixelHeart, PixelHeroGirl, PixelQuestionMarker } from './PixelSprites';

export type StageTheme = 'meadow' | 'sea' | 'heartnight';

export interface StageTileData {
  step: number;
  x: number;
  y: number;
  width: number;
  appearance: StageAppearance;
  hasReward?: boolean;
  gapFromPrev?: number;
}

interface HeroPose {
  x: number;
  y: number;
  rotation: number;
  fallen?: boolean;
}

interface SpecialFlightState {
  kind: 'boost' | 'loveBoost';
  progress: number;
}

interface JumpStageSceneProps {
  cameraX: number;
  displayStep: number;
  phase: StageTheme;
  tiles: StageTileData[];
  hero: HeroPose;
  power: number;
  isHolding: boolean;
  isJumping: boolean;
  specialFlight?: SpecialFlightState | null;
}

interface TileRenderMeta {
  tile: StageTileData;
  screenCenterX: number;
  screenBottom: number;
  screenWidth: number;
  tileHeight: number;
  style: CSSProperties;
}

function PixelTile({ tile, style, markerSize }: { tile: StageTileData; style: CSSProperties; markerSize: number }) {
  return (
    <div className={`pixel-stage-tile pixel-stage-tile-${tile.appearance.variant}`} style={style}>
      {tile.hasReward ? (
        <div className="pixel-stage-question-float">
          <PixelQuestionMarker size={markerSize} />
        </div>
      ) : null}
      <div className="pixel-stage-tile-top">
        <span className={`pixel-stage-motif motif-${tile.appearance.motif}`} />
      </div>
      <div className="pixel-stage-tile-front" />
    </div>
  );
}

function NightFireworks() {
  const bursts = [
    { point: 1, sequence: 'a', order: 1, color: 'pink' },
    { point: 2, sequence: 'a', order: 2, color: 'gold' },
    { point: 3, sequence: 'a', order: 3, color: 'blue' },
    { point: 2, sequence: 'b', order: 1, color: 'violet' },
    { point: 3, sequence: 'b', order: 2, color: 'mint' },
    { point: 1, sequence: 'b', order: 3, color: 'peach' },
    { point: 3, sequence: 'c', order: 1, color: 'blue' },
    { point: 1, sequence: 'c', order: 2, color: 'pink' },
    { point: 2, sequence: 'c', order: 3, color: 'gold' },
  ] as const;

  return (
    <div className="pixel-fireworks-sequence" aria-hidden="true">
      {bursts.map((burst) => (
        <span
          key={`${burst.point}-${burst.sequence}-${burst.order}`}
          className={`pixel-sky-firework firework-point-${burst.point} firework-seq-${burst.sequence}-${burst.order} firework-${burst.color}`}
        />
      ))}
    </div>
  );
}

function ThemeDecor({ theme, cameraShift, yOffset = 0 }: { theme: StageTheme; cameraShift: number; yOffset?: number }) {
  const themeClass = theme === 'heartnight' ? 'heart-night' : theme;
  const backdropStyle = { transform: `translate3d(${-cameraShift * 0.08}px, ${yOffset}px, 0)` } as CSSProperties;
  const farStyle = { transform: `translate3d(${-cameraShift * 0.16}px, ${yOffset}px, 0)` } as CSSProperties;
  const nearStyle = { transform: `translate3d(${-cameraShift * 0.25}px, ${yOffset}px, 0)` } as CSSProperties;

  return (
    <div className={`pixel-jump-backdrop theme-${themeClass}`} aria-hidden="true">
      <div className="pixel-jump-sky" style={backdropStyle}>
        {theme !== 'heartnight' ? <span className="pixel-sky-sun pixel-sky-body-centered" /> : <span className="pixel-sky-moon pixel-sky-body-centered" />}

        {theme === 'meadow' && (
          <>
            <span className="pixel-cloud pixel-cloud-a" />
            <span className="pixel-cloud pixel-cloud-b" />
            <span className="pixel-cloud pixel-cloud-c" />
          </>
        )}

        {theme === 'sea' && (
          <>
            <span className="pixel-cloud pixel-cloud-a" />
            <span className="pixel-cloud pixel-cloud-b" />
            <span className="pixel-cloud pixel-cloud-c" />
            <span className="pixel-seagull gull-a" />
            <span className="pixel-seagull gull-b" />
            <span className="pixel-seagull gull-c" />
          </>
        )}

        {theme === 'heartnight' && (
          <>
            {Array.from({ length: 18 }).map((_, index) => (
              <span key={`star-${index}`} className={`pixel-night-star star-${index + 1}`} />
            ))}
            <span className="pixel-cloud pixel-cloud-night-a" />
            <span className="pixel-cloud pixel-cloud-night-b" />
            <span className="pixel-cloud pixel-cloud-night-c" />
            <NightFireworks />
          </>
        )}
      </div>

      <div className="pixel-jump-far" style={farStyle}>
        {theme === 'meadow' && (
          <>
            <span className="pixel-mountain pixel-mountain-a" />
            <span className="pixel-mountain pixel-mountain-b" />
            <span className="pixel-mountain pixel-mountain-c" />
            <span className="pixel-tree pixel-tree-a" />
            <span className="pixel-tree pixel-tree-b" />
            <span className="pixel-tree pixel-tree-c" />
            <span className="pixel-tree pixel-tree-d" />
            <span className="pixel-bird pixel-bird-a" />
            <span className="pixel-bird pixel-bird-b" />
          </>
        )}

        {theme === 'sea' && (
          <>
            <span className="pixel-sea-dune dune-a" />
            <span className="pixel-sea-dune dune-b" />
            <span className="pixel-sea-island island-a" />
            <span className="pixel-sea-island island-b" />
            <span className="pixel-sea-island island-c" />
          </>
        )}

        {theme === 'heartnight' && (
          <>
            <span className="pixel-heart-hill hill-a" />
            <span className="pixel-heart-hill hill-b" />
            <span className="pixel-heart-hill hill-c" />
            <span className="pixel-ferris-wheel" />
          </>
        )}
      </div>

      <div className="pixel-jump-near" style={nearStyle}>
        {theme === 'meadow' && (
          <>
            {Array.from({ length: 10 }).map((_, index) => (
              <span key={`flower-${index}`} className={`pixel-flower flower-${(index % 4) + 1}`} style={{ left: `${8 + index * 11}%` }} />
            ))}
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={`bush-${index}`} className="pixel-bush" style={{ left: `${9 + index * 13}%` }} />
            ))}
            {Array.from({ length: 7 }).map((_, index) => (
              <span key={`grass-${index}`} className="pixel-grass" style={{ left: `${6 + index * 14}%` }} />
            ))}
          </>
        )}

        {theme === 'sea' && (
          <>
            <span className="pixel-sea-shallow" />
            <span className="pixel-sea-foam foam-a" />
            <span className="pixel-sea-foam foam-b" />
            <span className="pixel-sea-foam foam-c" />
            <span className="pixel-wave wave-a" />
            <span className="pixel-wave wave-b" />
            <span className="pixel-wave wave-c" />
            <span className="pixel-wave wave-d" />
            <span className="pixel-palm palm-a" />
            <span className="pixel-palm palm-b" />
            <span className="pixel-palm palm-c" />
            <span className="pixel-shell shell-a" />
            <span className="pixel-shell shell-b" />
            <span className="pixel-starfish" />
            <span className="pixel-beach-grass beach-grass-a" />
            <span className="pixel-beach-grass beach-grass-b" />
          </>
        )}

        {theme === 'heartnight' && (
          <>
            {Array.from({ length: 7 }).map((_, index) => (
              <span key={`spark-${index}`} className="pixel-heart-spark" style={{ left: `${10 + index * 12}%` }} />
            ))}
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={`heart-${index}`} className={`pixel-glow-heart heart-${index + 1}`}>
                <PixelHeart size={20 + (index % 2) * 4} />
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function interpolateByX(worldX: number, worldPoints: number[], screenPoints: number[]) {
  if (worldPoints.length === 0) return 0;
  if (worldPoints.length === 1) return screenPoints[0] ?? 0;
  if (worldX <= worldPoints[0]) return screenPoints[0] ?? 0;
  const lastIndex = worldPoints.length - 1;
  if (worldX >= worldPoints[lastIndex]) return screenPoints[lastIndex] ?? 0;

  for (let index = 0; index < lastIndex; index += 1) {
    const start = worldPoints[index];
    const end = worldPoints[index + 1];
    if (worldX >= start && worldX <= end) {
      const ratio = (worldX - start) / Math.max(1, end - start);
      return (screenPoints[index] ?? 0) + ((screenPoints[index + 1] ?? 0) - (screenPoints[index] ?? 0)) * ratio;
    }
  }

  return screenPoints[lastIndex] ?? 0;
}

function JumpStageScene({ cameraX, phase, tiles, hero, isHolding, isJumping, specialFlight = null }: JumpStageSceneProps) {
  const [viewportWidth, setViewportWidth] = useState(() => (typeof window === 'undefined' ? 1200 : window.innerWidth));

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isPhone = viewportWidth <= 430;
  const isTablet = viewportWidth <= 760;
  const heroSize = isPhone ? 74 : isTablet ? 84 : 104;
  const markerSize = isPhone ? 36 : isTablet ? 40 : 52;
  const laneWidth = isPhone ? 300 : isTablet ? 500 : 900;
  const laneHeight = isPhone ? 232 : isTablet ? 258 : 322;
  const localParallaxShift = cameraX - (tiles[0]?.x ?? cameraX);
  const leftPadding = isPhone ? 18 : isTablet ? 28 : 54;
  const rightPadding = isPhone ? 18 : isTablet ? 34 : 60;
  const usableWidth = laneWidth - leftPadding - rightPadding;
  const minX = Math.min(...tiles.map((tile) => tile.x - tile.width / 2));
  const maxX = Math.max(...tiles.map((tile) => tile.x + tile.width / 2));
  const worldSpan = Math.max(1, maxX - minX);
  const scaleX = usableWidth / worldSpan;
  const minY = Math.min(...tiles.map((tile) => tile.y));
  const maxY = Math.max(...tiles.map((tile) => tile.y));
  const verticalSpan = Math.max(60, maxY - minY + 120);
  const scaleY = (isPhone ? 0.54 : isTablet ? 0.64 : 0.76) * ((laneHeight - 54) / verticalSpan);
  const floorOffset = isPhone ? 24 : isTablet ? -6 : 8;

  const getScreenCenterX = (worldX: number) => leftPadding + (worldX - minX) * scaleX;
  const getScreenBottomY = (worldY: number) => floorOffset + (worldY - minY) * scaleY;

  const tileMeta = useMemo<TileRenderMeta[]>(() => {
    if (isPhone) {
      const phoneCenters = [66, 160, 254];
      const baseBottom = -48;
      return tiles.map((tile, index) => {
        const palette = BLOCK_PALETTES[tile.appearance.paletteIndex % BLOCK_PALETTES.length];
        const screenWidth = 70 + (tile.width - 132) * 0.06;
        const tileHeight = 68 + (index === 0 ? 10 : index === 1 ? 2 : 8);
        const screenBottom = baseBottom;
        const screenCenterX = phoneCenters[index] ?? phoneCenters[phoneCenters.length - 1];
        return {
          tile,
          screenCenterX,
          screenBottom,
          screenWidth,
          tileHeight,
          style: {
            left: `${screenCenterX - screenWidth / 2}px`,
            bottom: `${screenBottom}px`,
            width: `${screenWidth}px`,
            height: `${tileHeight}px`,
            ['--tile-top' as string]: palette.top,
            ['--tile-left' as string]: palette.left,
            ['--tile-right' as string]: palette.right,
            ['--tile-accent' as string]: palette.accent,
            ['--tile-icon' as string]: palette.icon,
            ['--tile-scale' as string]: `${Math.max(0.86, tile.appearance.scale)}`,
          } as CSSProperties,
        };
      });
    }

    return tiles.map((tile) => {
      const palette = BLOCK_PALETTES[tile.appearance.paletteIndex % BLOCK_PALETTES.length];
      const screenWidth = Math.max(isPhone ? 54 : 74, tile.width * scaleX);
      const tileHeight = Math.max(
        isPhone ? 50 : 72,
        60 + (tile.y - minY) * 0.18 + (tile.step % 3 === 0 ? 8 : tile.step % 3 === 1 ? 0 : 5) + (isPhone ? -4 : 6),
      );
      const screenCenterX = getScreenCenterX(tile.x);
      const screenBottom = getScreenBottomY(tile.y);
      return {
        tile,
        screenCenterX,
        screenBottom,
        screenWidth,
        tileHeight,
        style: {
          left: `${screenCenterX - screenWidth / 2}px`,
          bottom: `${screenBottom}px`,
          width: `${screenWidth}px`,
          height: `${tileHeight}px`,
          ['--tile-top' as string]: palette.top,
          ['--tile-left' as string]: palette.left,
          ['--tile-right' as string]: palette.right,
          ['--tile-accent' as string]: palette.accent,
          ['--tile-icon' as string]: palette.icon,
          ['--tile-scale' as string]: `${tile.appearance.scale}`,
        } as CSSProperties,
      };
    });
  }, [tiles, isPhone, scaleX, minY]);

  const flightStyle = useMemo(() => {
    if (!specialFlight) return null;

    const progress = specialFlight.progress;
    const startX = isPhone ? 24 : isTablet ? 40 : 54;
    const endX = laneWidth - (isPhone ? 30 : isTablet ? 48 : 72);
    const groundY = laneHeight - (isPhone ? 66 : isTablet ? 84 : 102);
    const parabola = 4 * progress * (1 - progress);
    const peak = specialFlight.kind === 'loveBoost' ? (isPhone ? 124 : isTablet ? 140 : 170) : (isPhone ? 104 : isTablet ? 118 : 150);
    const x = startX + (endX - startX) * progress;
    const y = groundY - parabola * peak - progress * (specialFlight.kind === 'loveBoost' ? 14 : 8);
    const rotation = specialFlight.kind === 'loveBoost' ? -6 + progress * 18 : -12 + progress * 22;

    return {
      left: `${x}px`,
      top: `${y}px`,
      transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
      ['--flight-progress' as string]: `${progress}`,
    } as CSSProperties;
  }, [specialFlight, isPhone, isTablet, laneHeight, laneWidth]);

  const heroStyle = useMemo(() => {
    if (!isPhone) {
      return {
        left: `${getScreenCenterX(hero.x)}px`,
        bottom: `${getScreenBottomY(hero.y)}px`,
        transform: `translateX(-50%) rotate(${hero.rotation}deg) scale(${isHolding && !isJumping ? 1.06 : 1}, ${isHolding && !isJumping ? 0.92 : 1})`,
      } as CSSProperties;
    }

    const worldPoints = tiles.map((tile) => tile.x);
    const screenCenters = tileMeta.map((item) => item.screenCenterX);
    const heroIdleWorldPoints = tiles.map((tile) => 108 + tile.y);
    const heroIdleScreenPoints = tileMeta.map((item) => item.screenBottom + item.tileHeight - 2);
    const heroScreenX = interpolateByX(hero.x, worldPoints, screenCenters);
    const expectedWorldY = interpolateByX(hero.x, worldPoints, heroIdleWorldPoints);
    const expectedScreenBottom = interpolateByX(hero.x, worldPoints, heroIdleScreenPoints);
    const extraScreenLift = (hero.y - expectedWorldY) * 0.64;

    return {
      left: `${heroScreenX}px`,
      bottom: `${expectedScreenBottom + extraScreenLift}px`,
      transform: `translateX(-50%) rotate(${hero.rotation}deg) scale(${isHolding && !isJumping ? 1.06 : 1}, ${isHolding && !isJumping ? 0.92 : 1})`,
    } as CSSProperties;
  }, [hero, isHolding, isJumping, isPhone, tileMeta, tiles]);

  return (
    <div
      className={`pixel-jump-scene theme-${phase === 'heartnight' ? 'heart-night' : phase} ${isPhone ? 'is-phone' : isTablet ? 'is-tablet' : 'is-desktop'}`}
      style={{ ['--lane-width' as string]: `${laneWidth}px`, ['--lane-height' as string]: `${laneHeight}px` }}
    >
      <ThemeDecor theme={phase} cameraShift={localParallaxShift} yOffset={0} />

      <div className="pixel-jump-lane" aria-hidden="true">
        <div className="pixel-stage-world">
          {tileMeta.map(({ tile, style }) => (
            <PixelTile key={tile.step} tile={tile} style={style} markerSize={markerSize} />
          ))}
        </div>

        <div className={`pixel-stage-mascot ${hero.fallen ? 'is-fallen' : ''} ${specialFlight ? 'is-hidden-during-flight' : ''}`} style={heroStyle}>
          <PixelHeroGirl size={heroSize} className="pixel-stage-girl" />
        </div>

        {specialFlight && flightStyle && (
          <div className={`pixel-special-flight ${specialFlight.kind === 'loveBoost' ? 'is-rocket-flight' : 'is-boost-flight'}`} style={flightStyle}>
            <span className="pixel-flight-trail trail-a" />
            <span className="pixel-flight-trail trail-b" />
            <span className="pixel-flight-trail trail-c" />
            {specialFlight.kind === 'loveBoost' ? (
              <div className="pixel-flight-rocket">
                <span className="pixel-flight-flame" />
                <span className="pixel-flight-heart"><PixelHeart size={30} /></span>
                <PixelHeroGirl size={heroSize * 0.72} className="pixel-stage-girl pixel-flight-rider" />
              </div>
            ) : (
              <div className="pixel-flight-jump">
                <PixelHeroGirl size={heroSize * 0.8} className="pixel-stage-girl" />
                <span className="pixel-flight-spark spark-a" />
                <span className="pixel-flight-spark spark-b" />
                <span className="pixel-flight-spark spark-c" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default JumpStageScene;
