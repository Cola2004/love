import type { CSSProperties } from 'react';

interface LoadingScreenProps {
  progress: number;
}

const PIXEL_HEART = [
  '0011001100',
  '0111111110',
  '1111111111',
  '1111111111',
  '0111111110',
  '0011111100',
  '0001111000',
  '0000110000',
] as const;

const TRACK_HEART = [
  '01100110',
  '11111111',
  '11111111',
  '01111110',
  '00111100',
  '00011000',
] as const;

const rainbowColors = ['#ff313d', '#ff9820', '#ffee38', '#76ee1f', '#2ce6f0', '#5c69ff', '#d92cf3'];
const titleChars = ['淼', '淼', '的', '冒', '险', '之', '旅'] as const;

function buildRainbowPixels() {
  const cells: { x: number; y: number; color: string }[] = [];
  const cell = 18;
  const cols = 36;
  const rows = 24;
  const centerX = 324;
  const centerY = 318;
  const outerRadius = 246;
  const innerRadius = 116;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = 12 + col * cell;
      const y = 32 + row * cell;
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      const dx = cx - centerX;
      const dy = (cy - centerY) * 1.16;
      const distance = Math.hypot(dx, dy);
      const withinArch = distance <= outerRadius && distance >= innerRadius && cy < centerY - 2;

      if (!withinArch) continue;

      const bandSize = (outerRadius - innerRadius) / rainbowColors.length;
      const bandIndex = Math.max(0, Math.min(rainbowColors.length - 1, Math.floor((outerRadius - distance) / bandSize)));
      cells.push({ x, y, color: rainbowColors[bandIndex] });
    }
  }

  return cells;
}

function buildTitleSlots() {
  const radius = 212;
  const centerX = 324;
  const centerY = 302;
  const angleOffsets = [170, 149, 128, 101, 74, 45, 20];

  return titleChars.map((char, index) => {
    const angle = (angleOffsets[index] * Math.PI) / 180;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY - Math.sin(angle) * radius;
    return { char, x, y };
  });
}

const rainbowPixels = buildRainbowPixels();
const titleSlots = buildTitleSlots();
const filledCells = PIXEL_HEART.flatMap((row, rowIndex) =>
  row.split('').map((cell, columnIndex) => ({ rowIndex, columnIndex, filled: cell === '1' })),
).filter((cell) => cell.filled);

function LoadingScreen({ progress }: LoadingScreenProps) {
  const safeProgress = Math.max(0, Math.min(100, progress));
  const fillCount = Math.round((safeProgress / 100) * filledCells.length);
  const heartLeft = `clamp(8px, calc(${safeProgress}% - 22px), calc(100% - 44px))`;
  const fillWidth =
    safeProgress >= 99.5
      ? 'calc(100% - 8px)'
      : safeProgress <= 0
        ? '0px'
        : `max(0px, calc(${heartLeft} - 8px))`;
  const trackStyle = {
    ['--loading-progress' as string]: `${safeProgress}%`,
    ['--loading-progress-safe' as string]: `${Math.max(safeProgress, 4)}%`,
    ['--loading-heart-left' as string]: heartLeft,
    ['--loading-fill-width' as string]: fillWidth,
  } as CSSProperties;

  return (
    <section className="screen-panel loading-screen glass-panel loading-screen-pixel loading-screen-v38 pixel-panel-soft">
      <div className="pixel-rainbow-art" aria-hidden="true">
        <svg viewBox="0 0 648 452" className="pixel-rainbow-svg" role="presentation">
          {rainbowPixels.map((pixel, index) => (
            <rect
              key={`${pixel.x}-${pixel.y}-${index}`}
              x={pixel.x}
              y={pixel.y}
              width="18"
              height="18"
              rx="2"
              fill={pixel.color}
            />
          ))}

          <g>
            <rect x="42" y="286" width="18" height="18" fill="#000" />
            <rect x="60" y="286" width="18" height="18" fill="#fff" />
            <rect x="78" y="286" width="18" height="18" fill="#b8eef5" />
            <rect x="96" y="286" width="18" height="18" fill="#b8eef5" />
            <rect x="114" y="286" width="18" height="18" fill="#000" />
            <rect x="42" y="304" width="18" height="18" fill="#fff" />
            <rect x="60" y="304" width="18" height="18" fill="#b8eef5" />
            <rect x="78" y="304" width="18" height="18" fill="#b8eef5" />
            <rect x="96" y="304" width="18" height="18" fill="#fff" />
            <rect x="114" y="304" width="18" height="18" fill="#000" />
            <rect x="60" y="322" width="18" height="18" fill="#000" />
            <rect x="78" y="322" width="18" height="18" fill="#b8eef5" />
            <rect x="96" y="322" width="18" height="18" fill="#000" />
          </g>

          <g>
            <rect x="516" y="286" width="18" height="18" fill="#000" />
            <rect x="534" y="286" width="18" height="18" fill="#fff" />
            <rect x="552" y="286" width="18" height="18" fill="#b8eef5" />
            <rect x="570" y="286" width="18" height="18" fill="#b8eef5" />
            <rect x="588" y="286" width="18" height="18" fill="#000" />
            <rect x="516" y="304" width="18" height="18" fill="#fff" />
            <rect x="534" y="304" width="18" height="18" fill="#b8eef5" />
            <rect x="552" y="304" width="18" height="18" fill="#b8eef5" />
            <rect x="570" y="304" width="18" height="18" fill="#fff" />
            <rect x="588" y="304" width="18" height="18" fill="#000" />
            <rect x="534" y="322" width="18" height="18" fill="#000" />
            <rect x="552" y="322" width="18" height="18" fill="#b8eef5" />
            <rect x="570" y="322" width="18" height="18" fill="#000" />
          </g>

          {titleSlots.map((slot, index) => (
            <g key={`${slot.char}-${index}`} transform={`translate(${slot.x} ${slot.y})`}>
              <text className="pixel-rainbow-title-shadow" textAnchor="middle" dominantBaseline="middle">
                {slot.char}
              </text>
              <text className="pixel-rainbow-title-main" textAnchor="middle" dominantBaseline="middle">
                {slot.char}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="pixel-heart-loader" aria-hidden="true">
        <div className="pixel-heart-grid">
          {PIXEL_HEART.flatMap((row, rowIndex) =>
            row.split('').map((cell, columnIndex) => {
              const filledIndex = filledCells.findIndex((item) => item.rowIndex === rowIndex && item.columnIndex === columnIndex);
              const isProgressFilled = filledIndex > -1 && filledIndex < fillCount;
              return (
                <span
                  key={`${rowIndex}-${columnIndex}`}
                  className={cell === '1' ? `filled ${isProgressFilled ? 'is-progress-filled' : ''}` : ''}
                />
              );
            }),
          )}
        </div>
      </div>

      <div className="loading-progress-number">{Math.round(safeProgress)}%</div>
      <div
        className={`loading-progress-track pixel-track ${safeProgress >= 99.5 ? 'is-complete' : ''}`}
        aria-hidden="true"
        style={trackStyle}
      >
        <div className={`loading-progress-fill ${safeProgress >= 99.5 ? 'is-complete' : ''}`} />
        <div
          className={`loading-progress-pixel-heart ${safeProgress >= 99.5 ? 'is-complete' : ''}`}
          style={{ left: 'var(--loading-heart-left)' }}
        >
          {TRACK_HEART.flatMap((row, rowIndex) =>
            row.split('').map((cell, columnIndex) => (
              <span key={`${rowIndex}-${columnIndex}`} className={cell === '1' ? 'filled' : ''} />
            )),
          )}
        </div>
      </div>
      <p className="loading-progress-copy">正在把今天的小惊喜一格一格点亮…</p>
    </section>
  );
}

export default LoadingScreen;
